import React, { useState, useEffect, useRef } from 'react';
import { 
  ShoppingBag, Grid, Music, LogOut, Plus, Minus, X, Trash2, 
  CreditCard, Smartphone, Calculator, Check, MessageSquare, ListMusic, Mic2, Send, Play, QrCode
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useTheme } from '../ThemeContext';

interface CashierDashboardProps {
  user: any;
  onLogout: () => void;
}

export default function CashierDashboard({ user, onLogout }: CashierDashboardProps) {
  const [activeTab, setActiveTab] = useState('CAJA');
  const [shiftStarted, setShiftStarted] = useState(false);
  const [pettyCash, setPettyCash] = useState('');
  const [ticket, setTicket] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [categoryFilter, setCategoryFilter] = useState('TODO');
  const [showCloseShiftModal, setShowCloseShiftModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentType, setPaymentType] = useState<'EFECTIVO' | 'QR' | 'MIXTO'>('EFECTIVO');
  const [inventoryFinal, setInventoryFinal] = useState<any[]>([]);
  const [cashAmount, setCashAmount] = useState('');
  const [qrAmount, setQrAmount] = useState('');
  const [expenses, setExpenses] = useState<any[]>([]);
  const [expenseAmount, setExpenseAmount] = useState('');
  const [expenseRef, setExpenseRef] = useState('');

  // DJ Panel State
  const [djTab, setDjTab] = useState<'CHAT' | 'PLAYLIST' | 'KARAOKES'>('CHAT');
  const [tables, setTables] = useState<any[]>([]);
  const [selectedTable, setSelectedTable] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [requests, setRequests] = useState<any[]>([]);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const constraintsRef = useRef(null);

  const { theme } = useTheme();

  useEffect(() => {
    fetchProducts();
    fetchInventory();
    fetchTables();
    fetchRequests();
    
    const interval = setInterval(() => {
      if (activeTab === 'PANEL DJ') {
        if (djTab === 'CHAT' && selectedTable) fetchMessages(selectedTable.id);
        fetchRequests();
      }
      if (activeTab === 'MESAS') {
        fetchTables();
      }
    }, 3000);
    
    return () => clearInterval(interval);
  }, [activeTab, djTab, selectedTable]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchInventory = async () => {
    const res = await fetch('/api/inventory');
    setInventoryFinal(await res.json());
  };

  const fetchProducts = async () => {
    const res = await fetch('/api/products');
    setProducts(await res.json());
  };

  const fetchTables = async () => {
    const res = await fetch('/api/tables');
    const data = await res.json();
    setTables(data);
    if (data.length > 0 && !selectedTable) setSelectedTable(data[0]);
  };

  const updateTablePosition = async (id: number, x: number, y: number) => {
    await fetch(`/api/tables/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ x, y }),
    });
  };

  const fetchMessages = async (tableId: number) => {
    const res = await fetch(`/api/messages/${tableId}`);
    setMessages(await res.json());
  };

  const fetchRequests = async () => {
    const res = await fetch('/api/requests');
    setRequests(await res.json());
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedTable) return;
    await fetch('/api/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ table_id: selectedTable.id, sender: 'Cajero', text: newMessage }),
    });
    setNewMessage('');
    fetchMessages(selectedTable.id);
  };

  const handleRequestStatus = async (id: number, status: string) => {
    await fetch(`/api/requests/${id}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    fetchRequests();
  };

  const addToTicket = (product: any) => {
    const existing = ticket.find(item => item.id === product.id);
    if (existing) {
      setTicket(ticket.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item));
    } else {
      setTicket([...ticket, { ...product, quantity: 1 }]);
    }
  };

  const removeFromTicket = (id: number) => {
    const existing = ticket.find(item => item.id === id);
    if (!existing) return;
    if (existing.quantity > 1) {
      setTicket(ticket.map(item => item.id === id ? { ...item, quantity: item.quantity - 1 } : item));
    } else {
      setTicket(ticket.filter(item => item.id !== id));
    }
  };

  const total = ticket.reduce((acc, item) => acc + (item.price * item.quantity), 0);

  const handlePayment = async () => {
    const sale = {
      user_id: user.id,
      cashier_name: user.username,
      total,
      cash: parseFloat(cashAmount || '0'),
      qr: parseFloat(qrAmount || '0'),
      payment_type: paymentType,
      items: ticket
    };

    const res = await fetch('/api/sales', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(sale),
    });

    if (res.ok) {
      setTicket([]);
      setShowPaymentModal(false);
      setCashAmount('');
      setQrAmount('');
    }
  };

  if (!shiftStarted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg)]">
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-[var(--card)] p-12 rounded-3xl border border-[var(--border)] text-center space-y-8 max-w-md w-full">
          <img src="/logo.png" className="w-24 h-24 mx-auto" referrerPolicy="no-referrer" />
          <h2 className="text-2xl font-bold tracking-widest text-[var(--text)]">INICIAR TURNO</h2>
          <div className="text-left">
            <label className="block text-xs uppercase text-white/40 mb-2">Caja Chica Inicial</label>
            <input 
              type="number" 
              value={pettyCash} 
              onChange={e => setPettyCash(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-4 text-2xl font-mono text-center text-white" 
              placeholder="0.00"
            />
          </div>
          <div className="flex flex-col gap-4">
            <button onClick={() => setShiftStarted(true)} className="bg-green-600 hover:bg-green-700 py-4 rounded-xl font-bold tracking-widest transition-all text-white">INICIAR TURNO</button>
            <button onClick={onLogout} className="bg-white/5 hover:bg-white/10 py-4 rounded-xl font-bold tracking-widest transition-all text-white">SALIR</button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-[var(--bg)] text-[var(--text)] overflow-hidden">
      {/* Header */}
      <header className="bg-[var(--sidebar)] border-b border-[var(--border)] px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <img src="/logo.png" className="w-10 h-10" referrerPolicy="no-referrer" />
          <nav className="flex gap-2">
            {['CAJA', 'MESAS', 'PANEL DJ'].map(tab => (
              <button 
                key={tab} 
                onClick={() => setActiveTab(tab)}
                className={`px-6 py-2 rounded-full text-xs font-bold transition-all ${activeTab === tab ? 'bg-[var(--accent)] text-white' : 'text-white/40 hover:text-white'}`}
              >
                {tab}
              </button>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-6">
          <span className="text-xs font-bold uppercase tracking-widest text-white/40">Cajero: <span className="text-white">{user.username}</span></span>
          <button onClick={onLogout} className="flex items-center gap-2 bg-white/5 hover:bg-white/10 px-4 py-2 rounded-lg text-xs font-bold transition-all">
            <LogOut size={14} /> SALIR
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex overflow-hidden">
        {activeTab === 'CAJA' && (
          <div className="flex-1 flex overflow-hidden">
            {/* Products Area */}
            <div className="flex-1 flex flex-col p-6 overflow-hidden">
              <div className="flex gap-4 mb-6">
                <div className="flex-1 flex gap-4">
                  <div className="flex-1">
                    <input value={expenseAmount} onChange={e => setExpenseAmount(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-sm text-white" placeholder="MONTO GASTO" />
                  </div>
                  <div className="flex-1">
                    <input value={expenseRef} onChange={e => setExpenseRef(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-sm text-white" placeholder="REFERENCIA" />
                  </div>
                  <button className="bg-orange-600 hover:bg-orange-700 px-6 rounded-lg text-xs font-bold text-white">GASTO</button>
                </div>
                <button className="bg-blue-600 hover:bg-blue-700 px-6 rounded-lg text-xs font-bold text-white">PENDIENTES</button>
              </div>

              <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
                {['TODO', 'BOTELLA', 'JARRA', 'SHOT', 'PACK', 'PROMOCION', 'OTROS'].map(cat => (
                  <button 
                    key={cat}
                    onClick={() => setCategoryFilter(cat)}
                    className={`px-6 py-2 rounded-lg text-[10px] font-bold transition-all whitespace-nowrap border ${categoryFilter === cat ? 'bg-white text-black border-white' : 'border-white/10 text-white/40'}`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="flex-1 overflow-y-auto grid grid-cols-4 gap-4 content-start">
                {products.filter(p => categoryFilter === 'TODO' || p.category === categoryFilter).map(product => (
                  <button 
                    key={product.id}
                    onClick={() => addToTicket(product)}
                    className="aspect-square bg-[var(--card)] border border-[var(--border)] rounded-2xl p-4 flex flex-col items-center justify-center text-center hover:border-[var(--accent)] transition-all group"
                  >
                    <span className="text-xs font-bold mb-2 group-hover:text-[var(--accent)] transition-colors uppercase">{product.name}</span>
                    <span className="text-sm font-mono text-white/40">${product.price.toFixed(2)}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Ticket Area */}
            <div className="w-80 bg-[var(--sidebar)] border-l border-[var(--border)] flex flex-col">
              <div className="p-6 border-b border-[var(--border)]">
                <h3 className="text-sm font-bold tracking-widest flex items-center gap-2">
                  <ShoppingBag size={16} /> TICKET
                </h3>
              </div>
              
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {ticket.map(item => (
                  <div key={item.id} className="flex items-center justify-between group">
                    <div className="flex-1">
                      <p className="text-xs font-bold uppercase">{item.name}</p>
                      <p className="text-[10px] text-white/40 font-mono">{item.quantity} x ${item.price.toFixed(2)}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={() => removeFromTicket(item.id)} className="p-1 bg-white/5 rounded hover:bg-red-600/20 hover:text-red-500 transition-all">
                        <Minus size={12} />
                      </button>
                      <span className="text-xs font-bold w-4 text-center">{item.quantity}</span>
                      <button onClick={() => addToTicket(item)} className="p-1 bg-white/5 rounded hover:bg-green-600/20 hover:text-green-500 transition-all">
                        <Plus size={12} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-6 bg-black/40 border-t border-[var(--border)] space-y-6">
                <div className="flex justify-between items-end">
                  <span className="text-xs uppercase tracking-widest text-white/40">Total</span>
                  <span className="text-3xl font-mono font-bold text-[var(--accent)]">${total.toFixed(2)}</span>
                </div>
                
                <button 
                  disabled={ticket.length === 0}
                  onClick={() => {
                    setCashAmount(total.toString());
                    setShowPaymentModal(true);
                  }}
                  className="w-full bg-[var(--accent)] hover:opacity-80 disabled:bg-white/5 disabled:text-white/20 py-4 rounded-xl font-bold tracking-widest transition-all text-white"
                >
                  COBRAR
                </button>

                <button 
                  onClick={() => setShowCloseShiftModal(true)}
                  className="w-full bg-white/5 hover:bg-white/10 py-3 rounded-xl text-[10px] font-bold uppercase tracking-widest mt-4 text-white"
                >
                  CERRAR CAJA
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'MESAS' && (
          <div className="flex-1 p-8 relative overflow-hidden bg-black/20" ref={constraintsRef}>
            <div className="absolute top-4 right-4 flex gap-4 z-20">
              <p className="text-[10px] uppercase tracking-widest text-white/20 pointer-events-none">Diseño de Planta (Arrastrable)</p>
            </div>
            
            {tables.map(table => (
              <motion.div 
                key={table.id} 
                drag
                dragConstraints={constraintsRef}
                dragMomentum={false}
                initial={{ x: table.x, y: table.y }}
                onDragEnd={(_, info) => {
                  updateTablePosition(table.id, info.point.x - (constraintsRef.current as any).getBoundingClientRect().left, info.point.y - (constraintsRef.current as any).getBoundingClientRect().top);
                }}
                className="absolute w-40 aspect-video rounded-xl flex flex-col items-center justify-center group shadow-2xl cursor-move z-10 p-4"
                style={{ backgroundColor: table.color }}
              >
                <span className="font-bold text-white drop-shadow-md pointer-events-none">{table.name}</span>
                <span className={`text-[8px] px-2 py-0.5 rounded-full font-bold uppercase mt-2 pointer-events-none ${table.status === 'free' ? 'bg-green-600/40 text-white' : 'bg-red-600/40 text-white'}`}>
                  {table.status === 'free' ? 'Libre' : 'Ocupado'}
                </span>
                
                {/* QR Quick View */}
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    window.open(table.qr_code, '_blank');
                  }}
                  className="absolute top-2 right-2 p-1 bg-black/40 rounded opacity-0 group-hover:opacity-100 transition-all text-white hover:bg-white/20"
                >
                  <QrCode size={12} />
                </button>
              </motion.div>
            ))}
          </div>
        )}

        {activeTab === 'PANEL DJ' && (
          <div className="flex-1 flex overflow-hidden">
            <div className="w-64 border-r border-[var(--border)] p-6 flex flex-col gap-4">
              <h3 className="text-xs font-bold uppercase tracking-widest text-white/40">Mesas Activas</h3>
              <div className="space-y-2 overflow-y-auto">
                {tables.map(table => (
                  <button 
                    key={table.id} 
                    onClick={() => {
                      setSelectedTable(table);
                      fetchMessages(table.id);
                    }}
                    className={`w-full p-4 rounded-xl text-left border transition-all ${selectedTable?.id === table.id ? 'bg-[var(--accent)] border-[var(--accent)] text-white' : 'bg-white/5 border-white/10 text-white/40 hover:bg-white/10'}`}
                  >
                    <p className="text-sm font-bold">{table.name}</p>
                    <p className={`text-[10px] ${selectedTable?.id === table.id ? 'text-white/80' : 'text-green-500'}`}>Activa</p>
                  </button>
                ))}
              </div>
            </div>
            <div className="flex-1 flex flex-col">
              <div className="p-6 border-b border-[var(--border)] flex gap-4">
                {['CHAT', 'PLAYLIST', 'KARAOKES'].map((tab: any) => (
                  <button 
                    key={tab} 
                    onClick={() => setDjTab(tab)}
                    className={`px-6 py-2 rounded-full text-xs font-bold transition-all ${djTab === tab ? 'bg-white text-black' : 'bg-white/5 text-white/40 hover:text-white'}`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
              
              <div className="flex-1 p-6 flex flex-col overflow-hidden">
                {djTab === 'CHAT' && (
                  <div className="flex-1 flex flex-col overflow-hidden">
                    <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-2">
                      {messages.map(msg => (
                        <div key={msg.id} className={`flex flex-col ${msg.sender === 'Cajero' ? 'items-end' : 'items-start'}`}>
                          <div className={`p-4 rounded-2xl max-w-[80%] ${msg.sender === 'Cajero' ? 'bg-[var(--accent)] text-white rounded-br-none' : 'bg-white/5 text-white rounded-bl-none border border-white/10'}`}>
                            <p className="text-[10px] text-white/40 mb-1 font-bold">{msg.sender}</p>
                            <p className="text-sm">{msg.text}</p>
                          </div>
                          <span className="text-[8px] text-white/20 mt-1">{new Date(msg.timestamp).toLocaleTimeString()}</span>
                        </div>
                      ))}
                      <div ref={chatEndRef} />
                    </div>
                    <div className="flex gap-4">
                      <input 
                        value={newMessage}
                        onChange={e => setNewMessage(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && handleSendMessage()}
                        className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[var(--accent)]" 
                        placeholder={selectedTable ? `Mensaje a ${selectedTable.name}...` : "Selecciona una mesa..."} 
                        disabled={!selectedTable}
                      />
                      <button 
                        onClick={handleSendMessage}
                        disabled={!selectedTable || !newMessage.trim()}
                        className="bg-[var(--accent)] hover:opacity-80 disabled:opacity-20 px-6 rounded-xl font-bold text-sm text-white transition-all"
                      >
                        <Send size={18} />
                      </button>
                    </div>
                  </div>
                )}

                {(djTab === 'PLAYLIST' || djTab === 'KARAOKES') && (
                  <div className="flex-1 overflow-y-auto space-y-4">
                    {requests.filter(r => r.type === (djTab === 'PLAYLIST' ? 'song' : 'karaoke')).map(req => (
                      <div key={req.id} className="bg-white/5 border border-white/10 p-4 rounded-2xl flex items-center gap-4 group hover:bg-white/10 transition-all">
                        <div className="w-24 aspect-video bg-black rounded-lg flex items-center justify-center relative overflow-hidden">
                          <img src={`https://img.youtube.com/vi/${req.youtube_id}/default.jpg`} className="w-full h-full object-cover opacity-60" />
                          <Play size={20} className="absolute text-white" />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-bold">{req.title}</p>
                          <p className="text-xs text-white/40">{req.artist}</p>
                          <p className="text-[10px] text-[var(--accent)] mt-1 font-bold uppercase tracking-tighter">Pedido por: {req.table_name}</p>
                        </div>
                        <div className="flex gap-2">
                          <button 
                            onClick={() => window.open(`https://www.youtube.com/watch?v=${req.youtube_id}`, '_blank')}
                            className="p-2 bg-green-600/20 text-green-500 rounded-lg hover:bg-green-600/40 transition-all"
                          >
                            <Play size={16} />
                          </button>
                          <button 
                            onClick={() => handleRequestStatus(req.id, 'completed')}
                            className="p-2 bg-white/10 text-white/40 rounded-lg hover:bg-white/20 transition-all"
                          >
                            <Check size={16} />
                          </button>
                          <button 
                            onClick={() => handleRequestStatus(req.id, 'rejected')}
                            className="p-2 bg-red-600/20 text-red-500 rounded-lg hover:bg-red-600/40 transition-all"
                          >
                            <X size={16} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Payment Modal */}
      <AnimatePresence>
        {showPaymentModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setShowPaymentModal(false)} />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative bg-[var(--card)] border border-[var(--border)] rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl"
            >
              <div className="p-8 border-b border-white/5 flex justify-between items-center">
                <h3 className="text-xl font-bold tracking-widest">COBRAR VENTA</h3>
                <button onClick={() => setShowPaymentModal(false)} className="text-white/40 hover:text-white"><X size={24} /></button>
              </div>
              
              <div className="p-8 flex gap-8">
                <div className="flex-1 space-y-8">
                  <div className="text-center">
                    <p className="text-xs uppercase tracking-widest text-white/40 mb-2">Monto a Cobrar</p>
                    <p className="text-6xl font-mono font-bold text-[var(--accent)]">${total.toFixed(2)}</p>
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <button onClick={() => { setPaymentType('EFECTIVO'); setCashAmount(total.toString()); setQrAmount('0'); }} className={`py-4 rounded-xl font-bold text-xs tracking-widest transition-all ${paymentType === 'EFECTIVO' ? 'bg-green-600 text-white' : 'bg-white/5 text-white/40'}`}>EFECTIVO</button>
                    <button onClick={() => { setPaymentType('QR'); setQrAmount(total.toString()); setCashAmount('0'); }} className={`py-4 rounded-xl font-bold text-xs tracking-widest transition-all ${paymentType === 'QR' ? 'bg-blue-600 text-white' : 'bg-white/5 text-white/40'}`}>QR</button>
                    <button onClick={() => { setPaymentType('MIXTO'); setCashAmount('0'); setQrAmount('0'); }} className={`py-4 rounded-xl font-bold text-xs tracking-widest transition-all ${paymentType === 'MIXTO' ? 'bg-orange-600 text-white' : 'bg-white/5 text-white/40'}`}>MIXTO</button>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center gap-4">
                      <div className="w-24 text-xs font-bold text-white/40 uppercase">Efectivo</div>
                      <input 
                        type="number" 
                        value={cashAmount} 
                        onChange={e => {
                          setCashAmount(e.target.value);
                          if (paymentType === 'MIXTO') {
                            const remaining = total - parseFloat(e.target.value || '0');
                            setQrAmount(remaining > 0 ? remaining.toFixed(2) : '0');
                          }
                        }}
                        className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-xl font-mono text-white" 
                      />
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="w-24 text-xs font-bold text-white/40 uppercase">QR</div>
                      <input 
                        type="number" 
                        value={qrAmount} 
                        onChange={e => setQrAmount(e.target.value)}
                        className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-xl font-mono text-white" 
                      />
                    </div>
                  </div>

                  <button 
                    onClick={handlePayment}
                    className="w-full bg-[var(--accent)] hover:opacity-80 py-6 rounded-2xl font-bold text-lg tracking-[0.2em] transition-all text-white"
                  >
                    ACEPTAR
                  </button>
                </div>

                {paymentType === 'MIXTO' && (
                  <div className="w-64 bg-black/40 rounded-2xl p-4 grid grid-cols-3 gap-2">
                    {[1,2,3,4,5,6,7,8,9,'.',0,'C'].map(key => (
                      <button 
                        key={key} 
                        onClick={() => {
                          if (key === 'C') setCashAmount('');
                          else setCashAmount(prev => prev + key);
                        }}
                        className="aspect-square bg-white/5 hover:bg-white/10 rounded-xl flex items-center justify-center text-xl font-bold font-mono text-white"
                      >
                        {key}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Close Shift Modal */}
      <AnimatePresence>
        {showCloseShiftModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setShowCloseShiftModal(false)} />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative bg-[var(--card)] border border-[var(--border)] rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl"
            >
              <div className="p-8 border-b border-white/5 flex justify-between items-center">
                <h3 className="text-xl font-bold tracking-widest uppercase">Resumen de Cierre</h3>
                <button onClick={() => setShowCloseShiftModal(false)} className="text-white/40 hover:text-white"><X size={24} /></button>
              </div>
              
              <div className="p-8 space-y-8">
                <div className="grid grid-cols-3 gap-4">
                  <div className="bg-white/5 p-4 rounded-xl text-center">
                    <p className="text-[10px] uppercase text-white/40 mb-1">Caja Inicial</p>
                    <p className="text-xl font-mono">${parseFloat(pettyCash || '0').toFixed(2)}</p>
                  </div>
                  <div className="bg-white/5 p-4 rounded-xl text-center">
                    <p className="text-[10px] uppercase text-white/40 mb-1">Ventas Efectivo</p>
                    <p className="text-xl font-mono text-green-500">$0.00</p>
                  </div>
                  <div className="bg-white/5 p-4 rounded-xl text-center">
                    <p className="text-[10px] uppercase text-white/40 mb-1">Ventas QR</p>
                    <p className="text-xl font-mono text-blue-500">$0.00</p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <button onClick={() => setShiftStarted(false)} className="flex-1 bg-red-600 hover:bg-red-700 py-4 rounded-xl font-bold tracking-widest uppercase text-white">Cerrar Caja</button>
                  <button onClick={() => setShowCloseShiftModal(false)} className="flex-1 bg-white/5 hover:bg-white/10 py-4 rounded-xl font-bold tracking-widest uppercase text-white">Volver</button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
