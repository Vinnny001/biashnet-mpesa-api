require("dotenv").config();


/*
=========================================================
BIASHNET M-PESA DARaja CONFIGURATION
=========================================================

Supports:

1. STK PUSH
   Buyer → BIASHNET

2. B2C
   BIASHNET → Seller

=========================================================
*/

/*
=========================================================
CLEAN ENV VALUE
=========================================================

Pasting a value into a hosting dashboard easily carries a
space or a line break with it, and Safaricom then rejects
the request with something that looks nothing like
"your credential has a space in it" — B2C answers
"The initiator information is invalid" (2001).
=========================================================
*/

function clean(value) {

    return typeof value === "string"
        ? value.trim()
        : value;

}


const DARajaConfig = {

    /*
    =====================================================
    COMMON AUTHENTICATION
    =====================================================
    */

    consumerKey:
        clean(process.env.MPESA_CONSUMER_KEY),

    consumerSecret:
        clean(process.env.MPESA_CONSUMER_SECRET),


    /*
    =====================================================
    C2B / STK BUSINESS SHORTCODE
    =====================================================
    */

    shortCode:
        clean(process.env.MPESA_SHORTCODE),

    passKey:
        clean(process.env.MPESA_PASSKEY),


    /*
    =====================================================
    STK CALLBACK
    =====================================================
    */

    callbackUrl:
        clean(process.env.CALLBACK_URL),


    /*
    =====================================================
    SAFARICOM OAUTH
    =====================================================
    */

    oauthUrl:
        clean(process.env.MPESA_OAUTH_URL) ||
        "https://api.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials",


    /*
    =====================================================
    STK PUSH URL
    =====================================================
    */

    stkPushUrl:
        clean(process.env.MPESA_STK_PUSH_URL) ||
        "https://api.safaricom.co.ke/mpesa/stkpush/v1/processrequest",


    /*
    =====================================================
    B2C CONFIGURATION
    =====================================================

    BIASHNET
        ↓
    Safaricom
        ↓
    Seller M-PESA

    =====================================================
    */

    b2cUrl:
        clean(process.env.MPESA_B2C_URL) ||
        "https://api.safaricom.co.ke/mpesa/b2c/v1/paymentrequest",


    /*
    B2C shortcode.

    Usually the same business shortcode used by
    your M-Pesa account, but kept separate so it
    can be changed independently later.
    */

    b2cShortCode:
        clean(process.env.MPESA_B2C_SHORTCODE) ||
        clean(process.env.MPESA_SHORTCODE),


    /*
    =====================================================
    B2C INITIATOR
    =====================================================

    This must be the initiator configured in your
    Safaricom Daraja B2C setup.
    */

    initiatorName:
        clean(process.env.MPESA_B2C_INITIATOR_NAME),


    /*
    =====================================================
    B2C SECURITY CREDENTIAL
    =====================================================

    This is the encrypted credential issued for
    your B2C integration.

    DO NOT expose this to frontend/mobile code.
    */

    securityCredential:
        clean(process.env.MPESA_B2C_SECURITY_CREDENTIAL),


    /*
    =====================================================
    B2C TIMEOUT CALLBACK
    =====================================================
    */

    b2cTimeoutUrl:
        clean(process.env.MPESA_B2C_TIMEOUT_URL) ||
        `${process.env.BACKEND_BASE_URL}/api/webhooks/mpesa/b2c/timeout`,


    /*
    =====================================================
    B2C RESULT CALLBACK
    =====================================================
    */

    b2cResultUrl:
        clean(process.env.MPESA_B2C_RESULT_URL) ||
        `${process.env.BACKEND_BASE_URL}/api/webhooks/mpesa/b2c`,


    /*
    Alias supported by darajaService
    */

    b2cCallbackUrl:
        clean(process.env.MPESA_B2C_CALLBACK_URL) ||
        clean(process.env.MPESA_B2C_RESULT_URL) ||
        `${process.env.BACKEND_BASE_URL}/api/webhooks/mpesa/b2c`,

};


/*
=========================================================
VALIDATE DARaja CONFIGURATION
=========================================================
*/

function validateDarajaConfig() {

    const required = {

        MPESA_CONSUMER_KEY:
            DARajaConfig.consumerKey,

        MPESA_CONSUMER_SECRET:
            DARajaConfig.consumerSecret,

        MPESA_SHORTCODE:
            DARajaConfig.shortCode,

        MPESA_PASSKEY:
            DARajaConfig.passKey,

        CALLBACK_URL:
            DARajaConfig.callbackUrl,

    };


    const missing =
        Object.entries(
            required
        )
            .filter(
                ([, value]) =>
                    !value
            )
            .map(
                ([key]) =>
                    key
            );


    if (
        missing.length > 0
    ) {

        throw new Error(
            `Missing M-PESA configuration: ${missing.join(", ")}`
        );

    }

}


/*
=========================================================
VALIDATE B2C CONFIGURATION
=========================================================

Do NOT include this in validateDarajaConfig()
because STK-only environments should still be able
to start.

The B2C service will call this when a withdrawal is
actually being initiated.

=========================================================
*/

function validateB2CConfig() {

    const required = {

        MPESA_B2C_URL:
            DARajaConfig.b2cUrl,

        MPESA_B2C_SHORTCODE:
            DARajaConfig.b2cShortCode,

        MPESA_B2C_INITIATOR_NAME:
            DARajaConfig.initiatorName,

        MPESA_B2C_SECURITY_CREDENTIAL:
            DARajaConfig.securityCredential,

        MPESA_B2C_TIMEOUT_URL:
            DARajaConfig.b2cTimeoutUrl,

        MPESA_B2C_RESULT_URL:
            DARajaConfig.b2cResultUrl,

    };


    /*
    A missing BACKEND_BASE_URL doesn't make b2cTimeoutUrl/
    b2cResultUrl empty — they're template literals, so it
    produces the literal string "undefined/api/webhooks/...",
    which the plain !value check below would NOT catch. Treat
    any URL containing the literal "undefined" as missing too.
    */
    const isMissing =
        (value) =>
            !value ||
            String(value).includes("undefined");


    const missing =
        Object.entries(
            required
        )
            .filter(
                ([, value]) =>
                    isMissing(value)
            )
            .map(
                ([key]) =>
                    key
            );


    if (
        missing.length > 0
    ) {

        throw new Error(
            `Missing M-PESA B2C configuration: ${missing.join(", ")}`
        );

    }


    return true;

}


/*
=========================================================
EXPORTS
=========================================================
*/

module.exports = {

    DARajaConfig,

    validateDarajaConfig,

    validateB2CConfig,

};