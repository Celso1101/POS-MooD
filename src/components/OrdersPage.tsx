import React, { useState, useEffect, useRef } from 'react';
import { 
  Menu as MenuIcon, Music, Mic2, MessageSquare, 
  Search, ShoppingCart, ChevronRight, Play, Heart, Plus, Send, X, ShoppingBag
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function OrdersPage() {
  const [activeTab, setActiveTab] = useState('MENU');
  const [products, setProducts] = useState<any[]>([]);
  const [tableInfo, setTableInfo] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState<any[]>([]);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tableCode = params.get('t');
    if (tableCode) {
      try {
        const tableName = Buffer.from(tableCode, 'base64').toString();
        fetchTableInfo(tableName);
      } catch (e) {
        console.error("Invalid table code");
      }
    }
    fetchProducts();
  }, []);

  useEffect(() => {
    if (tableInfo) {
      fetchMessages();
      const interval = setInterval(fetchMessages, 3000);
      return () => clearInterval(interval);
    }
  }, [tableInfo]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchTableInfo = async (name: string) => {
    const res = await fetch('/api/tables');
    const tables = await res.json();
    const table = tables.find((t: any) => t.name === name);
    if (table) setTableInfo(table);
  };

  const fetchProducts = async () => {
    const res = await fetch('/api/products');
    setProducts(await res.json());
  };

  const fetchMessages = async () => {
    if (!tableInfo) return;
    const res = await fetch(`/api/messages/${tableInfo.id}`);
    setMessages(await res.json());
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !tableInfo) return;
    await fetch('/api/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ table_id: tableInfo.id, sender: tableInfo.name, text: newMessage }),
    });
    setNewMessage('');
    fetchMessages();
  };

  const handleRequest = async (type: 'song' | 'karaoke', item: any) => {
    if (!tableInfo) return;
    await fetch('/api/requests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        table_id: tableInfo.id, 
        type, 
        title: item.title, 
        artist: item.artist, 
        youtube_id: item.id 
      }),
    });
    alert('Pedido enviado al DJ!');
  };

  const addToCart = (product: any) => {
    const existing = cart.find(item => item.id === product.id);
    if (existing) {
      setCart(cart.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item));
    } else {
      setCart([...cart, { ...product, quantity: 1 }]);
    }
  };

  const mockYoutubeResults = [
    { id: 'dQw4w9WgXcQ', title: 'Never Gonna Give You Up', artist: 'Rick Astley' },
    { id: 'kJQP7kiw5Fk', title: 'Despacito', artist: 'Luis Fonsi' },
    { id: 'fJ9rUzIMcZQ', title: 'Bohemian Rhapsody', artist: 'Queen' },
  ];

  return (
    <div className="min-h-screen bg-black text-white font-sans pb-24">
      {/* Header */}
      <header className="p-6 flex justify-between items-center border-b border-white/10 sticky top-0 bg-black/80 backdrop-blur-md z-40">
        <div>
          <h1 className="text-xl font-bold tracking-widest uppercase">BAR POS</h1>
          <p className="text-[10px] text-red-500 font-bold uppercase tracking-tighter">
            {tableInfo ? tableInfo.name : 'Mesa no identificada'}
          </p>
        </div>
        <div className="relative">
          <ShoppingCart size={24} className="text-white/60" />
          {cart.length > 0 && (
            <span className="absolute -top-2 -right-2 bg-red-600 text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
              {cart.reduce((acc, i) => acc + i.quantity, 0)}
            </span>
          )}
        </div>
      </header>

      {/* Content Area */}
      <main className="p-6">
        <AnimatePresence mode="wait">
          {activeTab === 'MENU' && (
            <motion.div 
              key="menu"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" size={18} />
                <input 
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-2xl pl-12 pr-4 py-4 text-sm focus:outline-none focus:border-red-500 transition-all" 
                  placeholder="Busca tu bebida favorita..." 
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                {products.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase())).map(product => (
                  <div key={product.id} className="bg-white/5 border border-white/10 rounded-3xl p-4 space-y-3 flex flex-col">
                    <div className="aspect-square bg-white/5 rounded-2xl flex items-center justify-center overflow-hidden">
                      {product.image_url ? <img src={product.image_url} className="w-full h-full object-cover" referrerPolicy="no-referrer" /> : <ShoppingBag className="text-white/10" size={32} />}
                    </div>
                    <div className="flex-1">
                      <h3 className="text-sm font-bold uppercase leading-tight">{product.name}</h3>
                      <p className="text-xs text-red-500 font-mono font-bold mt-1">${product.price.toFixed(2)}</p>
                    </div>
                    <button 
                      onClick={() => addToCart(product)}
                      className="w-full bg-white/10 hover:bg-red-600 py-3 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all"
                    >
                      Agregar
                    </button>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {(activeTab === 'KARAOKE' || activeTab === 'CANCIONES') && (
            <motion.div 
              key="dj"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <div className="text-center space-y-2">
                <h2 className="text-2xl font-bold tracking-widest uppercase">{activeTab}</h2>
                <p className="text-xs text-white/40">Busca y pide tu pista favorita al DJ</p>
              </div>

              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" size={18} />
                <input 
                  className="w-full bg-white/5 border border-white/10 rounded-2xl pl-12 pr-4 py-4 text-sm focus:outline-none focus:border-red-500 transition-all" 
                  placeholder="Artista o canción..." 
                />
              </div>

              <div className="space-y-4">
                {mockYoutubeResults.map(item => (
                  <div key={item.id} className="bg-white/5 border border-white/10 p-4 rounded-2xl flex items-center gap-4">
                    <div className="w-20 aspect-video bg-black rounded-lg flex items-center justify-center relative overflow-hidden">
                      <img src={`https://img.youtube.com/vi/${item.id}/default.jpg`} className="w-full h-full object-cover opacity-60" />
                      <Play size={16} className="absolute text-white" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-bold">{item.title}</p>
                      <p className="text-xs text-white/40">{item.artist}</p>
                    </div>
                    <button 
                      onClick={() => handleRequest(activeTab === 'KARAOKE' ? 'karaoke' : 'song', item)}
                      className="bg-red-600 p-3 rounded-xl hover:scale-110 transition-transform"
                    >
                      <Plus size={18} />
                    </button>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === 'CHAT' && (
            <motion.div 
              key="chat"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex flex-col h-[calc(100vh-250px)]"
            >
              <div className="flex-1 overflow-y-auto space-y-4 pr-2 mb-4">
                {messages.map(msg => (
                  <div key={msg.id} className={`flex flex-col ${msg.sender === 'Cajero' ? 'items-start' : 'items-end'}`}>
                    <div className={`p-4 rounded-2xl max-w-[85%] ${msg.sender === 'Cajero' ? 'bg-white/10 text-white rounded-bl-none border border-white/10' : 'bg-red-600 text-white rounded-br-none'}`}>
                      <p className="text-[10px] text-white/40 mb-1 font-bold">{msg.sender}</p>
                      <p className="text-sm">{msg.text}</p>
                    </div>
                    <span className="text-[8px] text-white/20 mt-1">{new Date(msg.timestamp).toLocaleTimeString()}</span>
                  </div>
                ))}
                <div ref={chatEndRef} />
              </div>
              <div className="flex gap-3">
                <input 
                  value={newMessage}
                  onChange={e => setNewMessage(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSendMessage()}
                  className="flex-1 bg-white/5 border border-white/10 rounded-2xl px-4 py-4 text-sm focus:outline-none focus:border-red-500" 
                  placeholder="Escribe al DJ..." 
                />
                <button 
                  onClick={handleSendMessage}
                  className="bg-red-600 px-6 rounded-2xl font-bold transition-all active:scale-90"
                >
                  <Send size={20} />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-black/90 backdrop-blur-xl border-t border-white/10 p-4 flex justify-around items-center z-50">
        <NavButton active={activeTab === 'MENU'} icon={MenuIcon} label="MENÚ" onClick={() => setActiveTab('MENU')} />
        <NavButton active={activeTab === 'KARAOKE'} icon={Mic2} label="KARAOKE" onClick={() => setActiveTab('KARAOKE')} />
        <NavButton active={activeTab === 'CANCIONES'} icon={Music} label="CANCIONES" onClick={() => setActiveTab('CANCIONES')} />
        <NavButton active={activeTab === 'CHAT'} icon={MessageSquare} label="CHAT" onClick={() => setActiveTab('CHAT')} hasNotification={true} />
      </nav>
    </div>
  );
}

function NavButton({ active, icon: Icon, label, onClick, hasNotification }: any) {
  return (
    <button 
      onClick={onClick}
      className={`flex flex-col items-center gap-1 transition-all relative ${active ? 'text-red-500 scale-110' : 'text-white/40'}`}
    >
      <Icon size={24} />
      <span className="text-[8px] font-bold tracking-widest">{label}</span>
      {hasNotification && !active && (
        <span className="absolute top-0 right-0 w-2 h-2 bg-red-600 rounded-full animate-pulse"></span>
      )}
    </button>
  );
}
