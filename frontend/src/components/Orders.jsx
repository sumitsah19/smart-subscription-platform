import React, { useEffect, useState } from 'react';
import { fetchProducts, createSubscriptionsBulk } from '../services/api';

const frequencyOptions = ['WEEKLY', 'BIWEEKLY', 'MONTHLY', 'QUARTERLY'];

const Orders = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [queue, setQueue] = useState([]); // local queued subscriptions
    const [processing, setProcessing] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');
    const [errorMessage, setErrorMessage] = useState('');
    const [batchResults, setBatchResults] = useState([]);

    useEffect(() => {
        const load = async () => {
            try {
                const data = await fetchProducts();
                setProducts(data);
            } catch (err) {
                setError(err.message || 'Failed to load products');
            } finally {
                setLoading(false);
            }
        };
        load();
    }, []);

    const addToQueue = (product, quantity, frequency) => {
        const existing = queue.find(q => q.product.id === product.id && q.frequency === frequency);
        if (existing) {
            setQueue(queue.map(q => q === existing ? { ...q, quantity: q.quantity + quantity } : q));
        } else {
            setQueue([...queue, { product, quantity, frequency }]);
        }
    };

    const removeFromQueue = (index) => {
        setQueue(queue.filter((_, i) => i !== index));
    };

    const subscribeAll = async () => {
        if (queue.length === 0) return;
        setProcessing(true);
        setSuccessMessage('');
        setErrorMessage('');
        try {
            const payload = queue.map(item => ({
                productId: item.product.id,
                quantity: item.quantity,
                frequency: item.frequency
            }));

            const results = await createSubscriptionsBulk(payload);
            // results: [{ productId, success, message, subscription }]
            setBatchResults(results);

            const successIds = results.filter(r => r.success).map(r => r.productId);
            setQueue(prev => prev.filter(item => !successIds.includes(item.product.id)));

            const successCount = results.filter(r => r.success).length;
            const failCount = results.length - successCount;
            setSuccessMessage(`${successCount} subscriptions created.`);
            if (failCount > 0) {
                setErrorMessage(`${failCount} failed. See details below.`);
            }
        } catch (err) {
            console.error(err);
            const serverError = err.response?.data?.error || err.response?.data?.message;
            setErrorMessage(serverError ? serverError : ('Failed to create subscriptions: ' + (err.message || err)));
        } finally {
            setProcessing(false);
        }
    };

    if (loading) return <div className="p-8">Loading products...</div>;
    if (error) return <div className="p-8 text-red-500">Error: {error}</div>;

    const getProductName = (id) => {
        const p = products.find(x => x.id === id);
        return p ? p.name : null;
    };

    return (
        <div className="min-h-screen p-4 md:p-8 bg-gray-50">
            <div className="max-w-7xl mx-auto">
                <h1 className="text-2xl md:text-3xl font-bold mb-4">Add items to order (create subscriptions)</h1>
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                    <div className="lg:col-span-3">
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {products.map(product => (
                                <ProductCard key={product.id} product={product} onAdd={addToQueue} />
                            ))}
                        </div>
                    </div>

                    <aside className="lg:col-span-1 bg-white rounded-lg p-4 shadow sticky top-6">
                        <h2 className="font-semibold text-lg mb-2">My Queue</h2>
                        {queue.length === 0 && <div className="text-sm text-gray-500">No items queued. Add items from the list.</div>}
                        {successMessage && <div className="mt-3 p-2 bg-green-50 text-green-800 rounded text-sm">{successMessage}</div>}
                        {errorMessage && <div className="mt-3 p-2 bg-red-50 text-red-800 rounded text-sm">{errorMessage}</div>}
                        <ul className="space-y-2 mt-3">
                            {queue.map((q, idx) => (
                                <li key={idx} className="flex items-start justify-between">
                                    <div className="flex-1">
                                        <div className="font-medium text-sm">{q.product.name}</div>
                                        <div className="text-xs text-gray-500">{q.quantity} • {q.frequency}</div>
                                    </div>
                                    <button onClick={() => removeFromQueue(idx)} className="ml-3 text-red-500 text-sm">Remove</button>
                                </li>
                            ))}
                        </ul>

                        <div className="mt-4">
                            <button disabled={processing || queue.length===0} onClick={subscribeAll} className={`w-full px-4 py-2 rounded ${processing||queue.length===0 ? 'bg-gray-300 text-gray-600' : 'bg-blue-600 text-white hover:bg-blue-700'}`}>
                                {processing ? 'Processing...' : 'Subscribe All'}
                            </button>
                        </div>

                        {batchResults.length > 0 && (
                            <div className="mt-4">
                                <h3 className="text-sm font-medium mb-2">Batch Results</h3>
                                <ul className="space-y-2 text-sm">
                                    {batchResults.map((r, i) => (
                                        <li key={i} className={`p-2 rounded ${r.success ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
                                            <div className="font-medium">{r.subscription?.productName || getProductName(r.productId) || ('Product ' + r.productId)}</div>
                                            <div className="text-xs">{r.success ? r.message : r.message}</div>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </aside>
                </div>
            </div>
        </div>
    );
};

const ProductCard = ({ product, onAdd }) => {
    const [qty, setQty] = useState(1);
    const [freq, setFreq] = useState('MONTHLY');

    return (
        <div className="bg-white rounded-lg p-4 shadow hover:shadow-lg transition-colors flex flex-col">
            <div className="flex-1">
                <h3 className="font-semibold text-md mb-1">{product.name}</h3>
                <p className="text-sm text-gray-600 mb-3">{product.description}</p>
                <div className="text-sm font-medium mb-2">Price: ${product.price}</div>
            </div>

            <div className="mt-2 grid grid-cols-2 gap-2 items-center">
                <div>
                    <label className="text-xs text-gray-500">Qty</label>
                    <input type="number" min="1" value={qty} onChange={e => setQty(Math.max(1, parseInt(e.target.value || '1')))} className="w-full mt-1 p-2 border rounded" />
                </div>

                <div>
                    <label className="text-xs text-gray-500">Frequency</label>
                    <select value={freq} onChange={e => setFreq(e.target.value)} className="w-full mt-1 p-2 border rounded">
                        {frequencyOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                    </select>
                </div>

                <button onClick={() => onAdd(product, qty, freq)} className="col-span-2 mt-2 bg-green-600 text-white px-3 py-2 rounded hover:bg-green-700">Add to Queue</button>
            </div>
        </div>
    );
};

export default Orders;
