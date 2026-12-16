"use strict";
/**
 * Paymob (بايموب) — السعودية — كمحوّل في سجل بوابات الدفع.
 *
 * المسار المستخدم هو Unified Intention + Unified Checkout:
 *   1) POST {host}/v1/intention/   بترويسة  Authorization: Token <secretKey>
 *      → client_secret + intention_order_id
 *   2) تحويل العميل إلى
 *      https://ksa.checkout.paymob.com/?publicKey=<pk>&clientSecret=<cs>
 *   3) الاستعلام: POST {host}/api/ecommerce/orders/transaction_inquiry
 *      بجسم { auth_token, order_id } — والـ auth_token من
 *      POST {host}/api/auth/tokens بجسم { api_key }.
 *
 * ثلاثة مفاتيح ولا واحد: الـ secret key وحده يُنشئ النيّة، والـ public key
 * وحده يفتح صفحة الدفع، والـ API key وحده يُصدر رمز الاستعلام. مفتاح واحد
 * ناقص = بوابة تنجح في الإنشاء وتفشل في التأكيد، وهو أسوأ الأعطال.
 *
 * لا webhook هنا بقرار صريح: المصالحة في paymentGatewayApi.ts تستعلم
 * خادماً-إلى-خادم عند العودة وفي المسح الدوري، وهي القناة الموثوقة أصلاً.
 * رابط العودة من Paymob يحمل hmac، لكننا لا نُعلّم الطلب مدفوعاً منه،
 * فلا حاجة إلى سرّ الـ HMAC ولا إلى نقطة نهاية عامة جديدة.
 *
 * البيئة: Paymob تستخدم نفس المضيف للتجربة والإنتاج، والوضع يُحدّده بادئة
 * المفتاح (sk_test_ / sk_live_). لذلك نتحقّق من تطابق البادئة مع البيئة
 * المختارة في اختبار الاتصال بدل الوثوق بحقل البيئة وحده.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.paymobAdapter = exports.fromCents = exports.toCents = void 0;
exports.parseIntegrationIds = parseIntegrationIds;
exports.splitName = splitName;
exports.toE164Saudi = toE164Saudi;
exports.keyMatchesEnvironment = keyMatchesEnvironment;
exports.detectSubMethod = detectSubMethod;
exports.mapInquiryState = mapInquiryState;
const gatewayHttp_1 = require("./gatewayHttp");
const gatewayTypes_1 = require("./gatewayTypes");
/** مضيف الـ API السعودي. التجربة والإنتاج يتشاركانه. */
const API_HOST = "https://ksa.paymob.com";
/** مضيف صفحة الدفع الموحّدة السعودية. */
const CHECKOUT_HOST = "https://ksa.checkout.paymob.com";
/** الريال يُرسل بالهللات (أصغر وحدة) — Paymob تتوقّع amount بالسنتات. */
const toCents = (amount) => Math.round(amount * 100);
exports.toCents = toCents;
const fromCents = (cents) => cents / 100;
exports.fromCents = fromCents;
/**
 * يحوّل حقل "معرّفات التكامل" النصّي إلى مصفوفة payment_methods.
 *
 * الأدمن يلصق ما تعطيه لوحة Paymob: أرقام مفصولة بفاصلة أو مسافة أو سطر.
 * الأرقام تُرسل أرقاماً (Paymob تقبل الاسم نصّاً أيضاً، فنُبقي أي قيمة
 * غير رقمية كما هي بدل رفضها).
 */
function parseIntegrationIds(raw) {
    return (raw || "")
        .split(/[\s,;]+/)
        .map((part) => part.trim())
        .filter(Boolean)
        .map((part) => (/^\d+$/.test(part) ? Number(part) : part));
}
/** يقسم الاسم الكامل إلى أول وأخير — Paymob تطلب الاثنين. */
function splitName(fullName) {
    const parts = (fullName || "").trim().split(/\s+/).filter(Boolean);
    const firstName = parts[0] || "عميل";
    const lastName = parts.slice(1).join(" ") || firstName;
    // حدّ Paymob ٥٠ حرفاً لكل حقل.
    return { firstName: firstName.slice(0, 50), lastName: lastName.slice(0, 50) };
}
/**
 * الجوال بصيغة E.164 (‎+9665…‎).
 *
 * normalizeSaudiMobile في paymentGatewayApi.ts تُخرج الصيغة المحلّية
 * (05…) لأن البوابات الأخرى تطلبها، وأمثلة Paymob كلّها برمز الدولة
 * (‎+201010101010‎). مزوّدو التقسيط داخل Paymob يطابقون الرقم بالمشتري
 * عندهم، ورقم بلا رمز دولة يفشل ذلك المطابقة بصمت: لا رسالة خطأ، فقط
 * طريقة دفع لا تظهر. التحويل هنا ولا يمسّ المُسوّي المشترك.
 */
function toE164Saudi(mobile) {
    const digits = (mobile || "").replace(/\D/g, "");
    if (!digits)
        return "";
    if (digits.startsWith("00966"))
        return `+${digits.slice(2)}`;
    if (digits.startsWith("966"))
        return `+${digits}`;
    if (digits.startsWith("0"))
        return `+966${digits.slice(1)}`;
    if (digits.startsWith("5") && digits.length === 9)
        return `+966${digits}`;
    return `+${digits}`;
}
/** هل بادئة المفتاح تطابق البيئة المختارة؟ فراغ البادئة يُقبل (مفاتيح قديمة). */
function keyMatchesEnvironment(key, environment) {
    const value = (key || "").trim();
    if (!/_(test|live)_/.test(value))
        return true;
    return environment === "production"
        ? value.includes("_live_")
        : value.includes("_test_");
}
/**
 * أي مزوّد تقسيط وراء Paymob، إن وُجد.
 *
 * Paymob وسيط: المشتري قد يدفع بتمارا أو تابي من داخل صفحتها، فيبقى
 * gateway عندنا "paymob" وتضيع "٣ دفعات" من الفاتورة. الحقول التي قد
 * تحمل الاسم ثلاثة ولا توثّق قيمها لهذه الطرق، فنبحث في الثلاثة عن اسم
 * نعرفه ونتجاهل ما عداه — بطاقة أو محفظة تُرجع undefined، وهو الصحيح.
 */
function detectSubMethod(txn) {
    var _a, _b;
    const candidates = [
        (_a = txn === null || txn === void 0 ? void 0 : txn.source_data) === null || _a === void 0 ? void 0 : _a.type,
        (_b = txn === null || txn === void 0 ? void 0 : txn.source_data) === null || _b === void 0 ? void 0 : _b.sub_type,
        txn === null || txn === void 0 ? void 0 : txn.payment_method,
    ];
    for (const candidate of candidates) {
        const value = (candidate || "").toLowerCase();
        if (value.includes("tamara"))
            return "tamara";
        if (value.includes("tabby"))
            return "tabby";
    }
    return undefined;
}
/**
 * يُسوّي معاملة Paymob إلى حالتنا.
 *
 * الترتيب مقصود: الاسترداد والإبطال يسبقان النجاح، لأن المعاملة المستردّة
 * تبقى success: true عند Paymob — ولو قرأنا success أولاً لأعلنا "مدفوع"
 * عن مال رُدّ للعميل.
 */
function mapInquiryState(txn) {
    if (!txn || txn.id === undefined || txn.id === null)
        return "pending";
    if (txn.is_refunded === true || txn.is_refund === true)
        return "refunded";
    if (txn.is_voided === true || txn.is_void === true)
        return "cancelled";
    if (txn.pending === true)
        return "pending";
    if (txn.success === true)
        return "paid";
    return "failed";
}
const intentionHeaders = (creds) => ({
    Authorization: `Token ${(creds.secretKey || "").trim()}`,
});
/** رمز استعلام قصير العمر، يُطلب عند كل استعلام ولا يُخزَّن. */
async function fetchAuthToken(creds) {
    const response = await (0, gatewayHttp_1.gatewayRequest)(`${API_HOST}/api/auth/tokens`, {
        gateway: "paymob",
        method: "POST",
        body: { api_key: (creds.apiKey || "").trim() },
    });
    const token = response === null || response === void 0 ? void 0 : response.token;
    if (!token) {
        throw new gatewayTypes_1.GatewayAuthError("Paymob لم تُرجع رمز استعلام");
    }
    return token;
}
exports.paymobAdapter = {
    id: "paymob",
    requiredCredentials: [
        "secretKey",
        "publicKey",
        "apiKey",
        "integrationIds",
    ],
    isAuthError(error) {
        if (error instanceof gatewayTypes_1.GatewayAuthError)
            return true;
        return (error instanceof gatewayHttp_1.GatewayHttpError && [401, 403].includes(error.status));
    },
    /**
     * اختبارَا شبكة حقيقيان بلا أثر جانبي:
     *
     *  1) POST /api/auth/tokens — يُثبت أن الـ API key صالح والحساب فعّال.
     *  2) POST /v1/intention/ بمعرّف تكامل مستحيل (0) — يُثبت أن الـ secret
     *     key صالح: مفتاح خاطئ يُرجع 401/403 قبل أي تحقّق من الجسم، ومفتاح
     *     صالح يُرجع 404 "Integration ID/Name does not exist". لا تُنشأ نيّة
     *     في الحالتين، فلا شيء يُترك خلفنا.
     *
     * ما لا يُختبر: أن معرّفات التكامل التي أدخلها الأدمن صحيحة — اختبارها
     * يتطلّب إنشاء نيّة حقيقية. البادئة والشكل فقط يُتحقَّق منهما محلياً.
     */
    async testConnection(creds, ctx) {
        const envLabel = ctx.environment === "production" ? "الإنتاج" : "التجربة";
        const ids = parseIntegrationIds(creds.integrationIds);
        if (ids.length === 0) {
            return {
                success: false,
                message: "أدخل معرّف تكامل واحداً على الأقل من لوحة Paymob.",
            };
        }
        for (const [field, label] of [
            ["secretKey", "المفتاح السرّي"],
            ["publicKey", "المفتاح العام"],
        ]) {
            if (!keyMatchesEnvironment(creds[field], ctx.environment)) {
                return {
                    success: false,
                    message: `${label} لا يطابق البيئة المختارة (${envLabel}).`,
                };
            }
        }
        try {
            await fetchAuthToken(creds);
        }
        catch (error) {
            const status = error instanceof gatewayHttp_1.GatewayHttpError ? error.status : undefined;
            return {
                success: false,
                message: status === 401 || status === 403 || status === 400
                    ? "مفتاح الـ API (API Key) غير صحيح."
                    : "فشل الاتصال بـ Paymob.",
                detail: (0, gatewayHttp_1.describeGatewayError)(error),
            };
        }
        try {
            await (0, gatewayHttp_1.gatewayRequest)(`${API_HOST}/v1/intention/`, {
                gateway: "paymob",
                method: "POST",
                headers: intentionHeaders(creds),
                body: {
                    amount: 100,
                    currency: "SAR",
                    payment_methods: [0],
                    billing_data: {
                        first_name: "test",
                        last_name: "test",
                        email: "test@example.com",
                        phone_number: "+966500000000",
                    },
                },
            });
            // نجاح غير متوقّع: معرّف تكامل 0 لا يوجد. نقبله بدل إفشال الإعداد،
            // لأن المفتاح السرّي قُبل وهو ما كنّا نختبره.
        }
        catch (error) {
            const status = error instanceof gatewayHttp_1.GatewayHttpError ? error.status : undefined;
            if (status === 401 || status === 403) {
                return {
                    success: false,
                    message: "المفتاح السرّي (Secret Key) غير صحيح أو غير مفعّل.",
                    detail: (0, gatewayHttp_1.describeGatewayError)(error),
                };
            }
            if (status === 0) {
                return {
                    success: false,
                    message: "فشل الاتصال بـ Paymob.",
                    detail: (0, gatewayHttp_1.describeGatewayError)(error),
                };
            }
            // 404 / 400 = المفتاح السرّي قُبل ورُفض معرّف التكامل الوهمي: المطلوب.
        }
        return {
            success: true,
            message: `تم الاتصال بـ Paymob بنجاح (${envLabel}).`,
            detail: `معرّفات التكامل المُعلنة: ${ids.length}`,
        };
    },
    async createCheckout(input, creds, ctx) {
        const { firstName, lastName } = splitName(input.customer.name);
        const publicKey = (creds.publicKey || "").trim();
        if (!publicKey) {
            throw new Error("المفتاح العام (Public Key) لـ Paymob مفقود");
        }
        // items مُتروكة بقصد: Paymob تشترط أن يساوي مجموع أسعار العناصر
        // المبلغ الكلّي، والكلّي هنا يشمل الشحن والضريبة، فأي تقريب في سطر
        // واحد يُفشل النيّة كلّها. الحقل اختياري، والمبلغ والمرجع يكفيان
        // للمطابقة في لوحة Paymob.
        const body = {
            amount: (0, exports.toCents)(input.amount),
            currency: input.currency,
            payment_methods: parseIntegrationIds(creds.integrationIds),
            billing_data: {
                first_name: firstName,
                last_name: lastName,
                email: input.customer.email,
                phone_number: toE164Saudi(input.customer.mobile),
                street: input.address.street || "NA",
                building: input.address.building || "NA",
                city: input.address.city || "NA",
                state: input.address.district || "NA",
                country: "SAU",
                apartment: "NA",
                floor: "NA",
            },
            // يعود إلينا في الاستعلام والـ callback باسم merchant_order_id.
            special_reference: input.orderRef,
            redirection_url: input.returnUrl,
            expiration: 3600,
        };
        const response = await (0, gatewayHttp_1.gatewayRequest)(`${API_HOST}/v1/intention/`, {
            gateway: "paymob",
            method: "POST",
            headers: intentionHeaders(creds),
            body,
        });
        const clientSecret = response === null || response === void 0 ? void 0 : response.client_secret;
        const orderId = response === null || response === void 0 ? void 0 : response.intention_order_id;
        if (!clientSecret || orderId === undefined || orderId === null) {
            throw new Error("Paymob لم تُرجع client_secret أو رقم الطلب");
        }
        const redirectUrl = `${CHECKOUT_HOST}/?publicKey=${encodeURIComponent(publicKey)}` +
            `&clientSecret=${encodeURIComponent(clientSecret)}`;
        return {
            redirectUrl,
            // رقم طلب Paymob: هو ما يقبله الاستعلام، بخلاف معرّف النيّة pi_…
            providerRef: String(orderId),
            raw: { intention_id: response === null || response === void 0 ? void 0 : response.id, order_id: orderId },
        };
    },
    async getStatus(providerRef, creds) {
        var _a;
        const authToken = await fetchAuthToken(creds);
        let txn = null;
        try {
            txn = await (0, gatewayHttp_1.gatewayRequest)(`${API_HOST}/api/ecommerce/orders/transaction_inquiry`, {
                gateway: "paymob",
                method: "POST",
                body: { auth_token: authToken, order_id: providerRef },
            });
        }
        catch (error) {
            // لا معاملة بعد: العميل لم يُكمل الدفع. ليس خطأ ولا فشلاً.
            if (error instanceof gatewayHttp_1.GatewayHttpError && error.status === 404) {
                return { state: "pending" };
            }
            throw error;
        }
        const cents = txn === null || txn === void 0 ? void 0 : txn.amount_cents;
        return {
            state: mapInquiryState(txn),
            providerCode: (txn === null || txn === void 0 ? void 0 : txn.txn_response_code) || ((_a = txn === null || txn === void 0 ? void 0 : txn.data) === null || _a === void 0 ? void 0 : _a.message),
            subMethod: detectSubMethod(txn),
            amount: typeof cents === "number" ? (0, exports.fromCents)(cents) : undefined,
            raw: {
                id: txn === null || txn === void 0 ? void 0 : txn.id,
                success: txn === null || txn === void 0 ? void 0 : txn.success,
                pending: txn === null || txn === void 0 ? void 0 : txn.pending,
                is_refunded: txn === null || txn === void 0 ? void 0 : txn.is_refunded,
                is_voided: txn === null || txn === void 0 ? void 0 : txn.is_voided,
                txn_response_code: txn === null || txn === void 0 ? void 0 : txn.txn_response_code,
            },
        };
    },
    // لا refund هنا: Paymob توثّق الاسترداد من لوحة التاجر، ولم تنشر عقد
    // نقطة نهاية للاسترداد في صفحة Manage Payments. الحقل اختياري في العقد.
};
//# sourceMappingURL=paymobAdapter.js.map