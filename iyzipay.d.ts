declare module 'iyzipay' {
  interface IyzipayConfig {
    apiKey: string;
    secretKey: string;
    uri: string;
  }

  // Generic SDK callback; the result shape depends on the endpoint.
  interface IyzipayCallback<TResult = Record<string, unknown>> {
    (err: unknown, result: TResult): void;
  }

  class Iyzipay {
    constructor(config: IyzipayConfig);
    checkoutForm: {
      retrieve(
        request: { locale: string; token: string; conversationId?: string },
        callback: IyzipayCallback<Iyzipay.CheckoutFormRetrieveResult>
      ): void;
    };
    checkoutFormInitialize: {
      create(
        request: Record<string, unknown>,
        callback: IyzipayCallback<Iyzipay.CheckoutFormInitializeResult>
      ): void;
    };
    static LOCALE: {
      TR: string;
      EN: string;
    };
    static CURRENCY: {
      TRY: string;
      USD: string;
      EUR: string;
      GBP: string;
    };
    static PAYMENT_GROUP: {
      PRODUCT: string;
      LISTING: string;
      SUBSCRIPTION: string;
    };
    static BASKET_ITEM_TYPE: {
      PHYSICAL: string;
      VIRTUAL: string;
    };
  }

  // Fields this codebase reads. Iyzico returns more; the index signature keeps
  // them reachable without pretending to know their types.
  namespace Iyzipay {
    interface CheckoutFormRetrieveResult {
      status?: string;
      errorCode?: string;
      errorMessage?: string;
      paymentStatus?: string;
      /** 1 approved, 0 in review, -1 rejected */
      fraudStatus?: number;
      basketId?: string;
      conversationId?: string;
      paymentId?: string;
      authCode?: string;
      paidPrice?: string | number;
      price?: string | number;
      token?: string;
      [key: string]: unknown;
    }

    interface CheckoutFormInitializeResult {
      status?: string;
      errorCode?: string;
      errorMessage?: string;
      token?: string;
      paymentPageUrl?: string;
      [key: string]: unknown;
    }
  }

  export = Iyzipay;
}




