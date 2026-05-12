'use client';

import { useState, useEffect, useRef } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Check, Printer, RotateCcw, Lock, Monitor } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useBarcodeScanner } from '@/hooks/use-barcode-scanner';
import { POSHeader } from '@/components/pos/POSHeader';
import { POSProductGrid } from '@/components/pos/POSProductGrid';
import { POSCart } from '@/components/pos/POSCart';
import { POSInvoicesModal } from '@/components/pos/POSInvoicesModal'; // Import
import { Item, Client, CartItem, InvoiceResult } from '@/types/pos';
import { Card } from '@/components/ui/Card'; // Still needed for Modals
import { CashSessionManager } from '@/components/cash-flow/CashSessionManager';

export default function VendasPage() {
    const router = useRouter();
    const [items, setItems] = useState<Item[]>([]);
    const [clients, setClients] = useState<Client[]>([]);
    const [cart, setCart] = useState<CartItem[]>([]);

    // Filter State
    const [filterCategory, setFilterCategory] = useState<string>('Todos');
    const [loading, setLoading] = useState(false);

    // Group Prices for selected client
    const [clientGroupPrices, setClientGroupPrices] = useState<Record<string, number>>({});

    // Client State
    const [selectedClientId, setSelectedClientId] = useState('');
    const [selectedClient, setSelectedClient] = useState<Client | null>(null);
    const [isQuickClient, setIsQuickClient] = useState(false);

    // Search State
    const [searchTerm, setSearchTerm] = useState('');
    const searchInputRef = useRef<HTMLInputElement>(null);

    // Transaction State
    const [lastInvoice, setLastInvoice] = useState<InvoiceResult | null>(null);
    const [showSuccessModal, setShowSuccessModal] = useState(false);

    // Ad-Hoc Client State
    const [adHocClient, setAdHocClient] = useState({ name: '', nif: '', address: '' });

    // Modals
    const [showProductModal, setShowProductModal] = useState(false);
    const [showServiceModal, setShowServiceModal] = useState(false);
    const [showCustomItemModal, setShowCustomItemModal] = useState(false);
    const [showClientModal, setShowClientModal] = useState(false);
    const [showInvoicesModal, setShowInvoicesModal] = useState(false); // New State

    // Quick Creation States
    const [newProduct, setNewProduct] = useState({ name: '', price: '', stock: '', barcode: '' });
    const [newService, setNewService] = useState({ name: '', price: '' });
    const [newClient, setNewClient] = useState({ name: '', nif: '', email: '', phone: '', address: '' });
    const [customItem, setCustomItem] = useState({ name: '', price: '', quantity: '1' });
    const [tempCustomItems, setTempCustomItems] = useState<CartItem[]>([]);

    // Quantity Numpad State
    const [showNumpad, setShowNumpad] = useState(false);
    const [numpadValue, setNumpadValue] = useState('');
    const [numpadItemId, setNumpadItemId] = useState<string | null>(null);

    // Proforma/Budget States
    const [showProformaModal, setShowProformaModal] = useState(false);
    const [proformas, setProformas] = useState<any[]>([]);
    const [proformaSearch, setProformaSearch] = useState('');

    // Drawer State
    const [showDrawerModal, setShowDrawerModal] = useState(false);
    const [drawerPassword, setDrawerPassword] = useState('');
    const [drawerLoading, setDrawerLoading] = useState(false);
    const [drawerPinEnabled, setDrawerPinEnabled] = useState(false);
    const [drawerAutoOpen, setDrawerAutoOpen] = useState(true);
    const [pinAction, setPinAction] = useState<'PULSE' | 'RECEIPT'>('PULSE');
    const [pendingInvoiceId, setPendingInvoiceId] = useState<string | number | null>(null);

    // Payment State
    const [paymentMethod, setPaymentMethod] = useState('CASH');
    const [splitCash, setSplitCash] = useState(0);
    const [splitCard, setSplitCard] = useState(0);
    const [isCreditSale, setIsCreditSale] = useState(false);
    const [globalDiscountValue, setGlobalDiscountValue] = useState('');

    // Installment State
    const [showInstallmentModal, setShowInstallmentModal] = useState(false);
    const [installmentConfig, setInstallmentConfig] = useState({
        enabled: false,
        downPayment: '',
        count: '2',
        firstDate: new Date().toISOString().split('T')[0]
    });

    // Custom Date State (Backdated Sales)
    const [saleDate, setSaleDate] = useState(new Date().toISOString().split('T')[0]);
    const [scannerActive, setScannerActive] = useState(true);

    // Helper to Pulse Drawer 
    const pulseDrawer = () => {
        const iframe = document.createElement('iframe');
        iframe.style.position = 'absolute';
        iframe.style.width = '0px';
        iframe.style.height = '0px';
        iframe.style.border = '0px';
        iframe.style.visibility = 'hidden';
        document.body.appendChild(iframe);

        const doc = iframe.contentWindow?.document;
        if (doc) {
            doc.open();
            doc.write('<html><body onload="window.print();">.</body></html>');
            doc.close();
            setTimeout(() => {
                if (document.body.contains(iframe)) {
                    document.body.removeChild(iframe);
                }
            }, 5000);
        }
    };

    async function handleVerifyPin(e: React.FormEvent) {
        e.preventDefault();
        setDrawerLoading(true);
        try {
            const res = await fetch('/api/settings/verify-pin', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ pin: drawerPassword })
            });

            if (res.ok) {
                const result = await res.json();
                if (result.valid) {
                    setShowDrawerModal(false);
                    setDrawerPassword('');
                    if (pinAction === 'RECEIPT' && pendingInvoiceId) {
                        const win = window.open(`/invoices/${pendingInvoiceId}/receipt`, '_blank');
                        if (!win) alert("Bloqueio de Popup detectado! Permita popups para imprimir.");
                    } else {
                        pulseDrawer();
                    }
                } else {
                    alert('PIN Incorreto.');
                }
            } else {
                alert('Erro ao verificar PIN.');
            }
        } catch (error) {
            console.error(error);
            alert('Erro de conexão.');
        } finally {
            setDrawerLoading(false);
        }
    }

    // Numpad Functions
    const handleNumpadInput = (key: string) => {
        if (key === 'C') {
            setNumpadValue('');
        } else if (key === 'BACK') {
            setNumpadValue(prev => prev.slice(0, -1));
        } else if (key === '.') {
            if (!numpadValue.includes('.')) setNumpadValue(prev => prev + '.');
        } else {
            setNumpadValue(prev => prev + key);
        }
    };

    const confirmNumpad = () => {
        if (numpadItemId && numpadValue) {
            const qty = parseFloat(numpadValue);
            if (!isNaN(qty) && qty > 0) {
                updateItemQuantity(numpadItemId, qty);
            }
        }
        setShowNumpad(false);
        setNumpadItemId(null);
    };

    async function fetchProformas() {
        try {
            const res = await fetch('/api/invoices?type=PROFORMA&status=PENDING');
            const data = await res.json();
            setProformas(data);
        } catch (error) {
            toast.error('Erro ao buscar orçamentos');
        }
    }

    function loadProformaIntoCart(proforma: any) {
        const newCart: CartItem[] = proforma.items.map((item: any) => ({
            id: item.productId || item.serviceId || `custom-${Date.now()}`,
            name: item.description,
            price: item.unitPrice,
            quantity: item.quantity,
            discount: item.discount || 0,
            type: item.productId ? 'PRODUCT' : item.serviceId ? 'SERVICE' : 'CUSTOM'
        }));

        setCart(newCart);
        if (proforma.clientId) {
            setSelectedClientId(proforma.clientId);
            setIsQuickClient(false);
        } else {
            setAdHocClient({
                name: proforma.customerName || '',
                nif: proforma.customerNif || '',
                address: proforma.customerAddress || ''
            });
            setIsQuickClient(true);
        }
        setShowProformaModal(false);
        toast.success(`Orçamento ${proforma.invoiceNo} carregado!`);
    }

    function startNewSale() {
        setCart([]);
        setSearchTerm('');
        setLastInvoice(null);
        setShowSuccessModal(false);
        setPaymentMethod('CASH');
        setInstallmentConfig({ enabled: false, downPayment: '', count: '2', firstDate: new Date().toISOString().split('T')[0] });
        setIsCreditSale(false);
        setSplitCash(0);
        setSplitCard(0);
        if (searchInputRef.current) searchInputRef.current.focus();
    }

    // Keyboard Shortcuts
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            // Prevent defaults for function keys
            if (e.key.startsWith('F')) {
                // e.preventDefault(); // Warning: this might block some browser functions if not careful
            }

            switch (e.key) {
                case 'F1':
                    e.preventDefault();
                    setShowClientModal(true);
                    break;
                case 'F2':
                    e.preventDefault();
                    setShowProductModal(true);
                    break;
                case 'F3':
                    e.preventDefault();
                    searchInputRef.current?.focus();
                    break;
                case 'F4':
                    e.preventDefault();
                    if (confirm('Limpar o carrinho?')) setCart([]);
                    break;
                case 'F5':
                    e.preventDefault();
                    setPaymentMethod('CASH');
                    handleCheckout('INVOICE');
                    break;
                case 'F6':
                    e.preventDefault();
                    setPaymentMethod('CARD');
                    handleCheckout('INVOICE');
                    break;
                case 'F8':
                    e.preventDefault();
                    handleCheckout('PROFORMA');
                    break;
                case 'F9':
                    e.preventDefault();
                    if (confirm('Deseja abrir a gaveta?')) {
                        if (drawerPinEnabled) {
                            setPinAction('PULSE');
                            setShowDrawerModal(true);
                        } else {
                            pulseDrawer();
                        }
                    }
                    break;
                case 'F10':
                    e.preventDefault();
                    setScannerActive(prev => !prev);
                    toast.info(`Scanner ${!scannerActive ? 'Ativo' : 'Inativo'}`);
                    break;
                case 'Escape':
                    setShowInvoicesModal(false);
                    setShowProductModal(false);
                    setShowServiceModal(false);
                    setShowClientModal(false);
                    setShowCustomItemModal(false);
                    setShowNumpad(false);
                    break;
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [cart, selectedClientId, isQuickClient, scannerActive, drawerPinEnabled]);

    useEffect(() => {
        refreshData();
    }, []);

    function refreshData() {
        Promise.all([
            fetch('/api/products').then(res => res.json()),
            fetch('/api/services').then(res => res.json()),
            fetch('/api/clients').then(res => res.json()),
            fetch('/api/settings', { cache: 'no-store' }).then(res => res.json())
        ]).then(([pData, sData, cData, settingsData]) => {
            const products = pData.map((p: any) => ({
                ...p,
                type: 'PRODUCT',
                category: p.category ? p.category.trim() : null,
                description: p.description
            }));
            const services = sData.map((s: any) => ({ ...s, type: 'SERVICE', category: 'Serviços', description: s.description }));
            setItems([...products, ...services]);
            setClients(cData);
            setDrawerPinEnabled(!!settingsData?.drawerPinEnabled);
            const autoOpen = settingsData?.drawerAutoOpen !== undefined ? settingsData.drawerAutoOpen : false;
            setDrawerAutoOpen(autoOpen);
        }).catch(err => console.error(err));
    }

    // Effect to handle client selection and group discounts
    useEffect(() => {
        if (selectedClientId) {
            const client = clients.find(c => c.id === selectedClientId);
            setSelectedClient(client || null);

            if (client?.group?.discountPct) {
                const discount = client.group.discountPct;
                setCart(prev => prev.map(item => ({ ...item, discount: Math.max(item.discount || 0, discount) })));
            }

            // Fetch custom prices for this client's group
            if (client?.clientGroupId) {
                fetch(`/api/commercial/price-lists?groupId=${client.clientGroupId}`)
                    .then(res => res.json())
                    .then(data => {
                        const priceMap: Record<string, number> = {};
                        if (Array.isArray(data)) {
                            data.forEach((pl: any) => {
                                if (pl.productId) priceMap[pl.productId] = pl.price;
                                if (pl.serviceId) priceMap[pl.serviceId] = pl.price;
                            });
                        }
                        setClientGroupPrices(priceMap);
                    });
            } else {
                setClientGroupPrices({});
            }
        } else {
            setSelectedClient(null);
            setClientGroupPrices({});
        }
    }, [selectedClientId, clients]);

    // Categories Logic
    const uniqueCategories = Array.from(new Set(items.map(i => {
        if (i.type === 'SERVICE') return 'Serviços';
        if (!i.category) return 'Outros';

        // Normalize: trim and Title Case
        const raw = i.category.trim();
        return raw.charAt(0).toUpperCase() + raw.slice(1).toLowerCase();
    }))).filter(c => c !== 'Serviços').sort((a, b) => a.localeCompare(b));

    const hasServices = items.some(i => i.type === 'SERVICE');
    const categories = ['Todos', ...(hasServices ? ['Serviços'] : []), ...uniqueCategories];

    // Filter Items
    const filteredItems = items.filter(item => {
        const term = searchTerm.toLowerCase();
        const matchesTerm = item.name.toLowerCase().includes(term) ||
            (item.barcode && item.barcode.toLowerCase().includes(term)) ||
            (item.code && item.code.toLowerCase().includes(term));

        let itemCat = 'Outros';
        if (item.type === 'SERVICE') {
            itemCat = 'Serviços';
        } else if (item.category) {
            // Normalize item category to match filter
            const raw = item.category.trim();
            itemCat = raw.charAt(0).toUpperCase() + raw.slice(1).toLowerCase();
        }

        const matchesCategory = filterCategory === 'Todos' || itemCat === filterCategory;

        const isAvailable = item.type === 'SERVICE' || (item.stock && item.stock > 0);
        return matchesTerm && matchesCategory && isAvailable;
    });

    // Auto-add if exact barcode match
    useEffect(() => {
        if (!searchTerm) return;
        const exactMatch = items.find(item => item.barcode === searchTerm && (item.type === 'SERVICE' || (item.stock || 0) > 0));
        if (exactMatch) {
            addToCart(exactMatch);
            setSearchTerm('');
        }
    }, [searchTerm, items]);

    // Barcode Scanner Hook
    useBarcodeScanner({
        onScan: (barcode: string) => {
            const match = items.find(i => i.barcode === barcode);
            if (match) {
                if (match.type === 'PRODUCT' && match.stock && match.stock <= 0) {
                    alert('Produto sem estoque: ' + match.name);
                    return;
                }
                addToCart(match);
            } else {
                setSearchTerm(barcode);
            }
        }
    });

    function addToCart(item: Item, quantity: number = 1) {
        setCart(prev => {
            let newItems: CartItem[];
            const existing = prev.find(i => i.id === item.id);

            // Logic for Price and Discount
            const basePrice = clientGroupPrices[item.id] || item.price;
            const groupDiscount = selectedClient?.group?.discountPct || 0;

            if (existing) {
                if (item.type === 'PRODUCT' && item.stock && existing.quantity + quantity > item.stock) {
                    alert('Estoque insuficiente!');
                    return prev;
                }
                newItems = prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + quantity, price: basePrice } : i);
            } else {
                newItems = [...prev, { ...item, price: basePrice, quantity: quantity, discount: groupDiscount }];
            }

            const numDiscount = parseFloat(globalDiscountValue) || 0;
            if (numDiscount > 0) {
                const grossTotal = newItems.reduce((acc, i) => acc + (i.price * i.quantity), 0);
                if (grossTotal > 0) {
                    const pct = (numDiscount / grossTotal) * 100;
                    return newItems.map(i => ({ ...i, discount: Math.max(i.discount || 0, pct) }));
                }
            }
            return newItems;
        });
    }

    function updateItemQuantity(id: string, newQty: number) {
        if (newQty < 1) return;
        setCart(prev => prev.map(item => {
            if (item.id === id) {
                if (item.type === 'PRODUCT' && item.stock && newQty > item.stock) {
                    alert(`Estoque insuficiente! Máximo: ${item.stock}`);
                    return item;
                }
                return { ...item, quantity: newQty };
            }
            return item;
        }));
    }

    function removeFromCart(id: string) {
        setCart(prev => prev.filter(item => item.id !== id));
    }

    const total = cart.reduce((acc, item) => acc + ((item.price * item.quantity) * (1 - (item.discount || 0) / 100)), 0);

    const handleSearchKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            if (filteredItems.length > 0) {
                addToCart(filteredItems[0]);
                setSearchTerm('');
            }
        }
    };

    async function handleCheckout(type: 'PROFORMA' | 'INVOICE' | 'RECEIPT') {
        if (cart.length === 0) return alert('Carrinho vazio');
        if (!selectedClientId && !isQuickClient) return alert('Selecione um cliente');

        const finalClientId = isQuickClient ? undefined : selectedClientId;
        let status = 'PAID';
        if (type === 'PROFORMA') status = 'DRAFT';
        else if (type === 'INVOICE' && isCreditSale) status = 'PENDING';

        // Calculate Due Date based on Payment Term
        let dueDate: string | undefined = undefined;
        if (selectedClient?.paymentTerm?.days) {
            const date = new Date();
            date.setDate(date.getDate() + selectedClient.paymentTerm.days);
            dueDate = date.toISOString().split('T')[0];
        }

        try {
            const res = await fetch('/api/invoices', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    clientId: finalClientId,
                    paymentTermId: selectedClient?.paymentTermId,
                    dueDate: dueDate,
                    items: cart.map(item => ({
                        productId: item.type === 'PRODUCT' ? item.id : undefined,
                        serviceId: item.type === 'SERVICE' ? item.id : undefined,
                        name: item.name,
                        price: item.price,
                        quantity: item.quantity,
                        discount: item.discount
                    })),
                    total,
                    customerName: isQuickClient ? adHocClient.name : undefined,
                    customerNif: isQuickClient ? adHocClient.nif : undefined,
                    customerAddress: isQuickClient ? adHocClient.address : undefined,
                    type: type,
                    status: status,

                    paymentMethod: type === 'PROFORMA' ? undefined : (paymentMethod === 'SPLIT' ? 'MIXED' : paymentMethod),
                    splitPayments: paymentMethod === 'SPLIT' ? [
                        { method: 'CASH', amount: splitCash },
                        { method: 'CARD', amount: splitCard }
                    ] : undefined,

                    installments: installmentConfig.enabled ? parseInt(installmentConfig.count) : undefined,
                    downPayment: installmentConfig.enabled ? parseFloat(installmentConfig.downPayment || '0') : undefined,
                    firstDueDate: installmentConfig.enabled ? installmentConfig.firstDate : undefined,
                    customDate: saleDate !== new Date().toISOString().split('T')[0] ? saleDate : undefined
                })
            });

            if (res.ok) {
                const invoice = await res.json();
                setLastInvoice({
                    id: invoice.id,
                    total: invoice.total,
                    clientName: invoice.customerName || (selectedClientId ? clients.find(c => c.id === selectedClientId)?.name : 'Cliente')
                });

                setInstallmentConfig({ enabled: false, downPayment: '', count: '2', firstDate: new Date().toISOString().split('T')[0] });

                if (type !== 'PROFORMA' && drawerAutoOpen) {
                    if (drawerPinEnabled) {
                        setPinAction('RECEIPT');
                        setPendingInvoiceId(invoice.id);
                        setShowDrawerModal(true);
                    } else {
                        pulseDrawer();
                    }
                }

                // Auto-open print for PROFORMA
                if (type === 'PROFORMA') {
                    window.open(`/invoices/${invoice.id}/print`, '_blank');
                }

                setShowSuccessModal(true);
                setCart([]);
                setSearchTerm('');
                setIsCreditSale(false);
            } else {
                const errData = await res.json().catch(() => ({ error: 'Erro desconhecido' }));
                console.error("Erro na venda:", errData);
                alert(`Erro: ${errData.error || 'Falha ao processar venda'}`);
            }
        } catch (error) {
            console.error(error);
            alert('Erro de conexão ou falha no servidor.');
        }
    }

    // --- QUICK ACTION HANDLERS ---
    async function handleQuickClientSubmit(e: React.FormEvent) {
        e.preventDefault();
        try {
            const res = await fetch('/api/clients', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...newClient, type: 'INDIVIDUAL' })
            });
            if (res.ok) {
                const c = await res.json();
                setClients(prev => [c, ...prev]);
                setSelectedClientId(c.id);
                setIsQuickClient(false);
                setShowClientModal(false);
                setNewClient({ name: '', nif: '', email: '', phone: '', address: '' });
                alert('Cliente cadastrado com sucesso!');
            } else {
                alert('Erro ao criar cliente');
            }
        } catch (err) { alert('Erro ao conectar com servidor'); }
    }

    async function handleQuickProductSubmit(e: React.FormEvent) {
        e.preventDefault();
        try {
            const res = await fetch('/api/products', { method: 'POST', body: JSON.stringify(newProduct) });
            if (res.ok) {
                const p = await res.json();
                setItems(prev => [...prev, { ...p, type: 'PRODUCT' }]);
                addToCart({ ...p, type: 'PRODUCT' });
                setShowProductModal(false);
                setNewProduct({ name: '', price: '', stock: '', barcode: '' });
            }
        } catch (err) { alert('Erro ao criar produto'); }
    }

    async function handleQuickServiceSubmit(e: React.FormEvent) {
        e.preventDefault();
        try {
            const res = await fetch('/api/services', { method: 'POST', body: JSON.stringify(newService) });
            if (res.ok) {
                const s = await res.json();
                setItems(prev => [...prev, { ...s, type: 'SERVICE', category: 'Serviços' }]);
                addToCart({ ...s, type: 'SERVICE', category: 'Serviços' });
                setShowServiceModal(false);
                setNewService({ name: '', price: '' });
            }
        } catch (err) { alert('Erro ao criar serviço'); }
    }

    function handleCustomItemSubmit(e?: React.FormEvent, isBatchAdd = false) {
        if (e) e.preventDefault();
        const hasInput = customItem.name && customItem.price;
        let inputItem: CartItem | null = null;

        if (hasInput) {
            const price = parseFloat(customItem.price);
            if (isNaN(price) || price <= 0) return alert('Preço inválido');
            const CartInputItem: CartItem = {
                id: `custom-${Date.now()}-${Math.random()}`,
                name: customItem.name,
                price: price,
                quantity: parseFloat(customItem.quantity) || 1,
                type: 'CUSTOM',
                stock: 0,
                category: 'Diverso',
                discount: selectedClient?.group?.discountPct || 0
            };
            inputItem = CartInputItem;
        } else if (isBatchAdd) {
            return;
        }

        if (isBatchAdd && inputItem) {
            setTempCustomItems(prev => [...prev, inputItem!]);
            setCustomItem({ name: '', price: '', quantity: '1' });
        } else {
            const finalBatch = [...tempCustomItems];
            if (inputItem) finalBatch.push(inputItem);
            if (finalBatch.length === 0) return;

            finalBatch.forEach(item => {
                addToCart(item, item.quantity);
            });

            setShowCustomItemModal(false);
            setCustomItem({ name: '', price: '', quantity: '1' });
            setTempCustomItems([]);
        }
    }

    // --- RENDER ---
    return (
        <div className="h-screen flex flex-col bg-[#f4f6f9] text-slate-800 overflow-hidden font-sans relative antialiased">
            {/* Watermark */}
            <div className="absolute top-1/2 left-1/3 -translate-x-1/2 -translate-y-1/2 w-[40vw] opacity-[0.03] pointer-events-none z-0 grayscale mix-blend-multiply flex items-center justify-center">
                <Monitor size={400} strokeWidth={0.5} className="text-slate-900" />
            </div>

            <POSHeader
                scannerActive={scannerActive}
                onOpenCustomItem={() => setShowCustomItemModal(true)}
                onOpenService={() => setShowServiceModal(true)}
                onOpenProduct={() => setShowProductModal(true)}
                onOpenClient={() => setShowClientModal(true)}
                onOpenInvoices={() => setShowInvoicesModal(true)}
                onOpenProformas={() => { fetchProformas(); setShowProformaModal(true); }}
            />

            {/* Main Content Grid */}
            <div className="flex-1 flex overflow-hidden">
                {/* Left Panel: Product Selection */}
                <div className="flex-1 min-w-0">
                    <POSProductGrid
                        loading={loading}
                        searchTerm={searchTerm}
                        setSearchTerm={setSearchTerm}
                        handleSearchKeyDown={handleSearchKeyDown}
                        filterCategory={filterCategory}
                        setFilterCategory={setFilterCategory}
                        categories={categories}
                        filteredItems={filteredItems}
                        onAddToCart={addToCart}
                    />
                </div>

                {/* RIGHT SIDE: CART */}
                <POSCart
                    cart={cart}
                    clients={clients}
                    selectedClientId={selectedClientId}
                    setSelectedClientId={setSelectedClientId}
                    isQuickClient={isQuickClient}
                    setIsQuickClient={setIsQuickClient}
                    adHocClient={adHocClient}
                    setAdHocClient={setAdHocClient}
                    globalDiscountValue={globalDiscountValue}
                    setGlobalDiscountValue={setGlobalDiscountValue}
                    setCart={setCart}
                    updateItemQuantity={updateItemQuantity}
                    removeFromCart={removeFromCart}
                    onOpenNumpad={(item) => { setNumpadValue(item.quantity.toString()); setNumpadItemId(item.id); setShowNumpad(true); }}
                    handleCheckout={handleCheckout}
                    total={total}
                    paymentMethod={paymentMethod}
                    setPaymentMethod={setPaymentMethod}
                    onOpenInstallment={() => setShowInstallmentModal(true)}
                    splitCash={splitCash}
                    setSplitCash={setSplitCash}
                    splitCard={splitCard}
                    setSplitCard={setSplitCard}
                    saleDate={saleDate}
                    setSaleDate={setSaleDate}
                />
            </div>

            {/* Invoices Modal */}
            {showInvoicesModal && (
                <POSInvoicesModal onClose={() => setShowInvoicesModal(false)} />
            )}
            {/* Orçamentos Modal (Proformas) */}
            {showProformaModal && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(5px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
                    <Card style={{ padding: '2rem', width: '600px', background: 'rgba(30, 41, 59, 0.95)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.1)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                            <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'white' }}>Importar Orçamentos</h2>
                            <Button variant="ghost" onClick={() => setShowProformaModal(false)} style={{ color: '#94a3b8' }}>Fechar</Button>
                        </div>

                        <Input
                            placeholder="Buscar por cliente ou nº orçamento..."
                            value={proformaSearch}
                            onChange={e => setProformaSearch(e.target.value)}
                            style={{ marginBottom: '1.5rem', background: 'rgba(255,255,255,0.05)', color: 'white' }}
                        />

                        <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
                            {proformas.filter(p =>
                                p.invoiceNo.toLowerCase().includes(proformaSearch.toLowerCase()) ||
                                (p.customerName && p.customerName.toLowerCase().includes(proformaSearch.toLowerCase()))
                            ).map(p => (
                                <div key={p.id} style={{ padding: '1rem', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ fontWeight: 'bold', color: 'white' }}>{p.invoiceNo}</div>
                                        <div style={{ fontSize: '0.85rem', color: '#94a3b8' }}>{p.customerName || 'Cliente Avulso'} • {new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(p.total)}</div>
                                    </div>
                                    <Button onClick={() => loadProformaIntoCart(p)} style={{ background: '#818CF8', color: 'white' }}>Carregar</Button>
                                </div>
                            ))}
                            {proformas.length === 0 && <p style={{ textAlign: 'center', color: '#94a3b8', padding: '2rem' }}>Nenhum orçamento encontrado.</p>}
                        </div>
                    </Card>
                </div>
            )}

            {/* MODALS SECTION */}
            {/* Custom Item Modal */}
            {showCustomItemModal && (
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
                    <Card className="w-full max-w-md p-6 bg-white border-slate-200 shadow-2xl rounded-none">
                        <h2 className="text-xl font-bold text-slate-800 mb-6 uppercase tracking-tight">Item Diverso (Produto/Serviço)</h2>
                        <form onSubmit={(e) => handleCustomItemSubmit(e, false)} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Nome do Produto ou Serviço</label>
                                <Input
                                    placeholder="Ex: Mão de Obra, Peça Especial..."
                                    value={customItem.name}
                                    onChange={e => setCustomItem({ ...customItem, name: e.target.value })}
                                    className="bg-slate-50 border-slate-200 text-slate-900 rounded-none focus-visible:ring-blue-600"
                                    autoFocus
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Preço Unitário (AOA)</label>
                                    <Input
                                        placeholder="0.00"
                                        type="number"
                                        value={customItem.price}
                                        onChange={e => setCustomItem({ ...customItem, price: e.target.value })}
                                        className="bg-slate-50 border-slate-200 text-slate-900 rounded-none focus-visible:ring-blue-600"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Quantidade</label>
                                    <Input
                                        placeholder="1"
                                        type="number"
                                        value={customItem.quantity}
                                        onChange={e => setCustomItem({ ...customItem, quantity: e.target.value })}
                                        className="bg-slate-50 border-slate-200 text-slate-900 rounded-none focus-visible:ring-blue-600"
                                    />
                                </div>
                            </div>
                            <div className="pt-2 flex gap-3">
                                <Button type="button" variant="outline" onClick={() => setShowCustomItemModal(false)} className="flex-1 rounded-none border-slate-300 text-slate-600 hover:bg-slate-100 hover:text-slate-900">Cancelar</Button>
                                <Button type="button" onClick={() => handleCustomItemSubmit(undefined, true)} className="flex-1 rounded-none bg-blue-100 text-blue-700 hover:bg-blue-200 font-bold">+ Lote</Button>
                                <Button type="submit" className="flex-1 rounded-none bg-blue-600 text-white hover:bg-blue-700 font-bold shadow-md">Adicionar</Button>
                            </div>
                            {tempCustomItems.length > 0 && (
                                <div className="mt-4 pt-4 border-t border-slate-100">
                                    <p className="text-sm font-medium text-slate-500">Itens no lote: <span className="text-blue-600 font-bold">{tempCustomItems.length}</span></p>
                                </div>
                            )}
                        </form>
                    </Card>
                </div>
            )}

            {/* Numpad Modal */}
            {showNumpad && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[200] flex items-center justify-center p-4">
                    <Card className="p-6 w-full max-w-[320px] bg-white border-slate-200 shadow-2xl rounded-none">
                        <div className="mb-6 text-center border-b border-slate-200 pb-4">
                            <div className="text-4xl font-black text-slate-800 tracking-tight">{numpadValue || '0'}</div>
                        </div>
                        <div className="grid grid-cols-3 gap-3">
                            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => (
                                <button key={n} onClick={() => handleNumpadInput(n.toString())} className="p-4 text-2xl font-bold bg-slate-50 text-slate-800 border border-slate-200 hover:bg-slate-100 hover:border-slate-300 transition-colors rounded-none">{n}</button>
                            ))}
                            <button onClick={() => handleNumpadInput('.')} className="p-4 text-2xl font-bold bg-slate-50 text-slate-800 border border-slate-200 hover:bg-slate-100 hover:border-slate-300 transition-colors rounded-none">.</button>
                            <button onClick={() => handleNumpadInput('0')} className="p-4 text-2xl font-bold bg-slate-50 text-slate-800 border border-slate-200 hover:bg-slate-100 hover:border-slate-300 transition-colors rounded-none">0</button>
                            <button onClick={() => handleNumpadInput('BACK')} className="p-4 text-xl font-bold bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 hover:border-red-300 transition-colors rounded-none flex items-center justify-center">⌫</button>

                            <button onClick={() => setShowNumpad(false)} className="col-span-1 p-3 text-sm font-bold bg-transparent text-slate-500 hover:text-slate-700 transition-colors uppercase tracking-wider">Cancelar</button>
                            <button onClick={confirmNumpad} className="col-span-2 p-3 text-lg font-bold bg-blue-600 text-white hover:bg-blue-700 shadow-md transition-colors rounded-none uppercase tracking-wider">Confirmar</button>
                        </div>
                    </Card>
                </div>
            )}

            {/* Product Modal */}
            {showProductModal && (
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
                    <Card className="w-full max-w-md p-6 bg-white border-slate-200 shadow-2xl rounded-none">
                        <h2 className="text-xl font-bold text-slate-800 mb-6 uppercase tracking-tight">Novo Produto Rápido</h2>
                        <form onSubmit={handleQuickProductSubmit} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Nome do Produto</label>
                                <Input placeholder="Nome" value={newProduct.name} onChange={e => setNewProduct({ ...newProduct, name: e.target.value })} className="bg-slate-50 border-slate-200 text-slate-900 rounded-none focus-visible:ring-blue-600" required />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Preço (AOA)</label>
                                    <Input placeholder="Preço" type="number" value={newProduct.price} onChange={e => setNewProduct({ ...newProduct, price: e.target.value })} className="bg-slate-50 border-slate-200 text-slate-900 rounded-none focus-visible:ring-blue-600" required />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Estoque</label>
                                    <Input placeholder="Estoque Inicial" type="number" value={newProduct.stock} onChange={e => setNewProduct({ ...newProduct, stock: e.target.value })} className="bg-slate-50 border-slate-200 text-slate-900 rounded-none focus-visible:ring-blue-600" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Código de Barras</label>
                                <Input placeholder="Código de Barras" value={newProduct.barcode} onChange={e => setNewProduct({ ...newProduct, barcode: e.target.value })} className="bg-slate-50 border-slate-200 text-slate-900 rounded-none focus-visible:ring-blue-600" />
                            </div>
                            <div className="pt-4 flex gap-3">
                                <Button type="button" variant="outline" onClick={() => setShowProductModal(false)} className="flex-1 rounded-none border-slate-300 text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-bold">Cancelar</Button>
                                <Button type="submit" className="flex-1 rounded-none bg-blue-600 text-white hover:bg-blue-700 font-bold shadow-md">Criar Produto</Button>
                            </div>
                        </form>
                    </Card>
                </div>
            )}

            {/* Service Modal */}
            {showServiceModal && (
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
                    <Card className="w-full max-w-md p-6 bg-white border-slate-200 shadow-2xl rounded-none">
                        <h2 className="text-xl font-bold text-slate-800 mb-6 uppercase tracking-tight">Novo Serviço Rápido</h2>
                        <form onSubmit={handleQuickServiceSubmit} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Nome do Serviço</label>
                                <Input placeholder="Nome do Serviço" value={newService.name} onChange={e => setNewService({ ...newService, name: e.target.value })} className="bg-slate-50 border-slate-200 text-slate-900 rounded-none focus-visible:ring-blue-600" required />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Preço (AOA)</label>
                                <Input placeholder="Preço" type="number" value={newService.price} onChange={e => setNewService({ ...newService, price: e.target.value })} className="bg-slate-50 border-slate-200 text-slate-900 rounded-none focus-visible:ring-blue-600" required />
                            </div>
                            <div className="pt-4 flex gap-3">
                                <Button type="button" variant="outline" onClick={() => setShowServiceModal(false)} className="flex-1 rounded-none border-slate-300 text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-bold">Cancelar</Button>
                                <Button type="submit" className="flex-1 rounded-none bg-blue-600 text-white hover:bg-blue-700 font-bold shadow-md">Criar Serviço</Button>
                            </div>
                        </form>
                    </Card>
                </div>
            )}

            {/* Success Modal */}
            {showSuccessModal && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center z-[200] p-4">
                    <Card className="p-10 w-full max-w-lg text-center bg-white border-green-500/50 shadow-[0_0_50px_rgba(34,197,94,0.15)] rounded-none">
                        <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-green-500/20">
                            <Check size={48} className="text-white" strokeWidth={3} />
                        </div>
                        <h2 className="text-3xl font-black text-slate-800 mb-2 uppercase tracking-tighter">Venda Concluída!</h2>
                        <p className="text-lg text-slate-500 mb-8 font-medium">
                            Total Recebido: <strong className="text-green-600 block text-2xl mt-1">{lastInvoice && new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(lastInvoice.total)}</strong>
                        </p>

                        <div className="grid grid-cols-2 gap-4">
                            <Button onClick={startNewSale} variant="outline" className="h-14 text-base font-bold rounded-none border-slate-300 text-slate-700 hover:bg-slate-50 hover:text-slate-900 uppercase tracking-widest shadow-sm">
                                <RotateCcw size={18} className="mr-2" /> Nova Venda
                            </Button>
                            <Button
                                onClick={() => {
                                    if (lastInvoice) {
                                        const win = window.open(`/invoices/${lastInvoice.id}/receipt`, '_blank');
                                        if (!win) alert("Bloqueio de Popup!");
                                    }
                                }}
                                className="h-14 text-base font-bold rounded-none bg-green-600 text-white hover:bg-green-700 uppercase tracking-widest shadow-md"
                            >
                                <Printer size={18} className="mr-2" /> Imprimir Recibo
                            </Button>
                        </div>
                    </Card>
                </div>
            )}

            {/* Drawer Pin Modal */}
            {showDrawerModal && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[300] flex items-center justify-center p-4">
                    <Card className="p-8 w-full max-w-[350px] bg-white border-red-500/30 shadow-2xl rounded-none">
                        <div className="text-center mb-6">
                            <Lock size={32} className="text-red-500 mx-auto mb-4" />
                            <h2 className="text-xl font-bold text-slate-800 uppercase tracking-tight">Autorização Necessária</h2>
                            <p className="text-sm font-medium text-slate-500 mt-1">Digite o PIN para {pinAction === 'RECEIPT' ? 'Reimprimir' : 'Abrir Gaveta'}</p>
                        </div>
                        <form onSubmit={handleVerifyPin}>
                            <Input
                                type="password"
                                placeholder="PIN DE ACESSO"
                                value={drawerPassword}
                                onChange={e => setDrawerPassword(e.target.value)}
                                className="text-center text-2xl tracking-[0.5em] mb-6 h-14 bg-slate-50 border-slate-200 text-slate-900 rounded-none focus-visible:ring-red-500"
                                autoFocus
                            />
                            <div className="flex gap-3">
                                <Button type="button" variant="outline" onClick={() => setShowDrawerModal(false)} className="flex-1 rounded-none border-slate-300 text-slate-600 hover:bg-slate-50">Cancelar</Button>
                                <Button type="submit" disabled={drawerLoading} className="flex-1 rounded-none bg-red-600 text-white hover:bg-red-700 shadow-md">
                                    {drawerLoading ? 'Verificando...' : 'Confirmar'}
                                </Button>
                            </div>
                        </form>
                    </Card>
                </div>
            )}

            {/* Installment Config Modal */}
            {showInstallmentModal && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[300] flex items-center justify-center p-4">
                    <Card className="p-6 w-full max-w-md bg-white border-slate-200 shadow-2xl rounded-none">
                        <h2 className="text-xl font-bold text-slate-800 mb-6 uppercase tracking-tight">Configurar Parcelamento</h2>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Entrada (AOA)</label>
                                <Input
                                    type="number"
                                    value={installmentConfig.downPayment}
                                    onChange={e => setInstallmentConfig({ ...installmentConfig, downPayment: e.target.value })}
                                    placeholder="0.00"
                                    className="bg-slate-50 border-slate-200 text-slate-900 rounded-none focus-visible:ring-blue-600"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Número de Parcelas</label>
                                <select
                                    value={installmentConfig.count}
                                    onChange={e => setInstallmentConfig({ ...installmentConfig, count: e.target.value })}
                                    className="w-full p-2 bg-slate-50 border border-slate-200 text-slate-900 rounded-none focus-visible:ring-1 focus-visible:ring-blue-600 outline-none"
                                >
                                    <option value="2">2x</option>
                                    <option value="3">3x</option>
                                    <option value="4">4x</option>
                                    <option value="5">5x</option>
                                    <option value="6">6x</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Data da 1ª Parcela</label>
                                <Input
                                    type="date"
                                    value={installmentConfig.firstDate}
                                    onChange={e => setInstallmentConfig({ ...installmentConfig, firstDate: e.target.value })}
                                    className="bg-slate-50 border-slate-200 text-slate-900 rounded-none focus-visible:ring-blue-600"
                                />
                            </div>
                        </div>

                        <div className="flex gap-3 mt-8">
                            <Button variant="outline" onClick={() => setShowInstallmentModal(false)} className="flex-1 rounded-none border-slate-300 text-slate-600 hover:bg-slate-100 font-bold">Cancelar</Button>
                            <Button
                                onClick={() => {
                                    setInstallmentConfig({ ...installmentConfig, enabled: true });
                                    setPaymentMethod('CREDIT');
                                    setIsCreditSale(true);
                                    setShowInstallmentModal(false);
                                }}
                                className="flex-1 rounded-none bg-blue-600 text-white hover:bg-blue-700 font-bold shadow-md"
                            >
                                Confirmar
                            </Button>
                        </div>
                    </Card>
                </div>
            )}

            {/* Cash Session Manager (Invisible/Background) */}
            <CashSessionManager />
            {/* Client Modal */}
            {showClientModal && (
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
                    <Card className="w-full max-w-lg p-6 bg-white border-slate-200 shadow-2xl rounded-none">
                        <h2 className="text-xl font-bold text-slate-800 mb-6 uppercase tracking-tight">Novo Cliente Rápido</h2>
                        <form onSubmit={handleQuickClientSubmit} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="col-span-2">
                                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Nome Completo</label>
                                    <Input placeholder="Nome Completo" value={newClient.name} onChange={e => setNewClient({ ...newClient, name: e.target.value })} className="bg-slate-50 border-slate-200 text-slate-900 rounded-none focus-visible:ring-blue-600" required />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">NIF</label>
                                    <Input placeholder="NIF" value={newClient.nif} onChange={e => setNewClient({ ...newClient, nif: e.target.value })} className="bg-slate-50 border-slate-200 text-slate-900 rounded-none focus-visible:ring-blue-600" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Telefone</label>
                                    <Input placeholder="Telefone" value={newClient.phone} onChange={e => setNewClient({ ...newClient, phone: e.target.value })} className="bg-slate-50 border-slate-200 text-slate-900 rounded-none focus-visible:ring-blue-600" />
                                </div>
                                <div className="col-span-2">
                                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Email</label>
                                    <Input placeholder="Email" value={newClient.email} onChange={e => setNewClient({ ...newClient, email: e.target.value })} className="bg-slate-50 border-slate-200 text-slate-900 rounded-none focus-visible:ring-blue-600" />
                                </div>
                                <div className="col-span-2">
                                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Endereço</label>
                                    <Input placeholder="Endereço" value={newClient.address} onChange={e => setNewClient({ ...newClient, address: e.target.value })} className="bg-slate-50 border-slate-200 text-slate-900 rounded-none focus-visible:ring-blue-600" />
                                </div>
                            </div>
                            <div className="pt-4 flex gap-3">
                                <Button type="button" variant="outline" onClick={() => setShowClientModal(false)} className="flex-1 rounded-none border-slate-300 text-slate-600 hover:bg-slate-100 font-bold">Cancelar</Button>
                                <Button type="submit" className="flex-1 rounded-none bg-blue-600 text-white hover:bg-blue-700 font-bold shadow-md">Criar Cliente</Button>
                            </div>
                        </form>
                    </Card>
                </div>
            )}
        </div >
    );
}
