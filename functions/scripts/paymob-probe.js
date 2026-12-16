#!/usr/bin/env node
/**
 * تشخيص: لماذا لا تظهر طريقة دفع في صفحة Paymob الموحّدة؟
 *
 * يُنشئ نيّة (intention) حقيقية لكل معرّف تكامل *على حدة* ويطبع ردّ
 * Paymob. النيّة بلا دفع لا تُحصّل مالاً وتنتهي صلاحيتها وحدها، لكن
 * معرّفاً معطّلاً أو غير مُفعّل يُرجع خطأً صريحاً — وهو ما تُخفيه صفحة
 * الدفع حين تحذف الزرّ بصمت.
 *
 * المفاتيح تُقرأ من Firestore ولا تُطبع أبداً.
 *
 * الاستخدام:
 *   node functions/scripts/paymob-probe.js [storeId] [amountSAR]
 *
 * المصادقة: GOOGLE_APPLICATION_CREDENTIALS أو `gcloud auth application-default login`.
 */

/* eslint-disable no-console */

const admin = require("firebase-admin");
const fetch = require("node-fetch");

const API_HOST = "https://ksa.paymob.com";

const [storeIdArg, amountArg, comboArg] = process.argv.slice(2);
const storeId = storeIdArg || "halal";
const amountSAR = Number(amountArg || 3600);

async function main() {
  admin.initializeApp();
  const db = admin.firestore();

  const snap = await db.doc(`stores/${storeId}/settings/paymob`).get();
  if (!snap.exists) {
    throw new Error(`لا يوجد مستند stores/${storeId}/settings/paymob`);
  }
  // السجل الجديد يكتب تحت credentials؛ الشكل القديم كان مسطّحاً.
  const data = snap.data() || {};
  const creds = { ...data, ...(data.credentials || {}) };
  const secretKey = String(creds.secretKey || "").trim();
  const ids = String(creds.integrationIds || "")
    .split(/[\s,;]+/)
    .filter(Boolean);

  if (!secretKey) throw new Error("secretKey غير مخزّن");
  if (ids.length === 0) throw new Error("integrationIds فارغة");

  // بادئة المفتاح فقط، لتأكيد البيئة دون كشف المفتاح.
  const mode = secretKey.includes("_live_")
    ? "live"
    : secretKey.includes("_test_")
      ? "test"
      : "unknown";
  console.log(`المتجر: ${storeId}`);
  console.log(`وضع المفتاح السرّي: ${mode}`);
  console.log(`المبلغ: ${amountSAR} SAR`);
  console.log(`معرّفات التكامل المخزّنة: ${ids.join(", ")}\n`);

  // بلا وسيط ثالث: كل معرّف وحده. مع وسيط: مجموعة واحدة كما تُرسل فعلاً،
  // لأن الصفحة قد تُسقط طريقة حين تُجمع مع غيرها لا حين تكون وحدها.
  const groups = comboArg
    ? [comboArg.split(/[\s,;]+/).filter(Boolean)]
    : ids.map((id) => [id]);

  for (const group of groups) {
    const id = group.join("+");
    const body = {
      amount: Math.round(amountSAR * 100),
      currency: "SAR",
      payment_methods: group.map((g) => (/^\d+$/.test(g) ? Number(g) : g)),
      billing_data: {
        first_name: "Probe",
        last_name: "Test",
        email: "probe@example.com",
        phone_number: "+966512345678",
        street: "King Fahd Road",
        building: "1",
        city: "Riyadh",
        state: "Riyadh",
        country: "SAU",
        apartment: "NA",
        floor: "NA",
      },
      special_reference: `probe-${id}-${Date.now()}`,
      expiration: 600,
    };

    const response = await fetch(`${API_HOST}/v1/intention/`, {
      method: "POST",
      headers: {
        Authorization: `Token ${secretKey}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(body),
    });

    const text = await response.text();
    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = text;
    }

    if (!response.ok) {
      console.log(`✗ ${id} → HTTP ${response.status}`);
      console.log(`   ${JSON.stringify(parsed).slice(0, 600)}\n`);
      continue;
    }

    // ما يهمّ: هل أعادت Paymob هذا المعرّف ضمن طرق الدفع المقبولة؟
    const methods = parsed?.payment_methods || [];
    console.log(`✓ ${id} → نيّة ${parsed?.id || "?"}`);
    console.log(`   payment_methods: ${JSON.stringify(methods)}`);
    // client_secret خاص بهذه النيّة وحدها وينتهي معها: يُطبع ليُفتح الرابط
    // ويُرى أي زرّ ترسمه الصفحة فعلاً لهذا المعرّف.
    console.log(
      `   checkout: https://ksa.checkout.paymob.com/?publicKey=${
        creds.publicKey || ""
      }&clientSecret=${parsed?.client_secret || ""}\n`,
    );
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(`فشل: ${error.message}`);
    process.exit(1);
  });
