export interface Item {
    id: string;
    name: string;
    price: number;
    stock?: number;
    barcode?: string;
    code?: string;
    type: 'PRODUCT' | 'SERVICE' | 'CUSTOM';
    category?: string;
    description?: string;
}

export interface Client {
    id: string;
    name: string;
    nif?: string;
    creditLimit?: number;
    creditBalance?: number;
    clientGroupId?: string;
    group?: {
        discountPct: number;
    };
    paymentTermId?: string;
    paymentTerm?: {
        days: number;
    };
}

export interface CartItem extends Item {
    quantity: number;
    discount: number;
}

export interface InvoiceResult {
    id: string | number;
    total: number;
    clientName?: string;
}
