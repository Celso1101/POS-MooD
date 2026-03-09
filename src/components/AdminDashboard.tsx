import React, { useState, useEffect, useRef } from 'react';
import { 
  BarChart3, Users, Package, ShoppingBag, Grid, Settings, 
  Plus, Trash2, Edit, Search, FileText, Download, X, Save, Link as LinkIcon, LogOut, Palette, QrCode
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useTheme } from '../ThemeContext';

interface AdminDashboardProps {
  onLogout: () => void;
}

export default function AdminDashboard({ onLogout }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState('Reportes');
  const { theme } = useTheme();

  const SidebarItem = ({ icon: Icon, label }: { icon: any, label: string }) => (
    <button 
      onClick={() => setActiveTab(label)}
      className={`w-full flex items-center gap-4 px-6 py-4 transition-all ${activeTab === label ? 'bg-[var(--accent)] text-white' : 'text-white/60 hover:text-white hover:bg-white/5'}`}
    >
      <Icon size={20} />
      <span className="text-sm font-medium">{label}</span>
    </button>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-[var(--bg)] text-[var(--text)]">
      {/* Sidebar */}
      <div className="w-64 bg-[var(--sidebar)] border-r border-[var(--border)] flex flex-col">
        <div className="p-8">
          <img src="/logo.png" alt="Logo" className="w-16 h-16 mx-auto" referrerPolicy="no-referrer" />
        </div>
        <nav className="flex-1">
          <SidebarItem icon={BarChart3} label="Reportes" />
          <SidebarItem icon={Users} label="Usuarios" />
          <SidebarItem icon={Package} label="Inventario" />
          <SidebarItem icon={ShoppingBag} label="Productos" />
          <SidebarItem icon={Grid} label="Mesas" />
          <SidebarItem icon={Settings} label="Herramientas" />
        </nav>
        <div className="p-4 border-t border-[var(--border)]">
          <button 
            onClick={onLogout}
            className="w-full flex items-center gap-4 px-6 py-4 text-red-500 hover:bg-red-500/10 rounded-xl transition-all"
          >
            <LogOut size={20} />
            <span className="text-sm font-bold uppercase tracking-widest">Cerrar Sesión</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto p-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === 'Reportes' && <ReportesSection />}
            {activeTab === 'Usuarios' && <UsuariosSection />}
            {activeTab === 'Inventario' && <InventarioSection />}
            {activeTab === 'Productos' && <ProductosSection />}
            {activeTab === 'Mesas' && <MesasSection />}
            {activeTab === 'Herramientas' && <HerramientasSection />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

function ReportesSection() {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [sales, setSales] = useState<any[]>([]);
  const [stats, setStats] = useState<any[]>([]);

  useEffect(() => {
    fetchSales();
    fetchStats();
  }, [startDate, endDate]);

  const fetchSales = async () => {
    const res = await fetch(`/api/sales?start=${startDate}&end=${endDate}`);
    setSales(await res.json());
  };

  const fetchStats = async () => {
    const res = await fetch(`/api/sales/stats?start=${startDate}&end=${endDate}`);
    setStats(await res.json());
  };

  const topSold = stats.slice(0, 5);
  const leastSold = [...stats].reverse().slice(0, 5);

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold tracking-tight">Resumen de Ventas</h2>
      
      <div className="flex gap-4 bg-[var(--card)] p-6 rounded-xl border border-[var(--border)]">
        <div className="flex-1">
          <label className="block text-xs uppercase text-white/40 mb-2">Inicio</label>
          <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white" />
        </div>
        <div className="flex-1">
          <label className="block text-xs uppercase text-white/40 mb-2">Fin</label>
          <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white" />
        </div>
      </div>

      <div className="bg-[var(--card)] rounded-xl border border-[var(--border)] overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-white/5 text-xs uppercase tracking-widest text-white/40">
            <tr>
              <th className="px-6 py-4">Fecha / Hora</th>
              <th className="px-6 py-4">Cajero / Turno</th>
              <th className="px-6 py-4">QR</th>
              <th className="px-6 py-4">Efectivo</th>
              <th className="px-6 py-4">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {sales.map(sale => (
              <tr key={sale.id} className="hover:bg-white/5 transition-colors">
                <td className="px-6 py-4 text-sm">{new Date(sale.timestamp).toLocaleString()}</td>
                <td className="px-6 py-4 text-sm">{sale.cashier_name}</td>
                <td className="px-6 py-4 text-sm font-mono">${sale.qr.toFixed(2)}</td>
                <td className="px-6 py-4 text-sm font-mono">${sale.cash.toFixed(2)}</td>
                <td className="px-6 py-4 text-sm font-bold text-[var(--accent)]">${sale.total.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid grid-cols-2 gap-8">
        <div className="bg-[var(--card)] p-6 rounded-xl border border-[var(--border)]">
          <h3 className="text-lg font-bold mb-4">MÁS VENDIDOS</h3>
          <div className="space-y-4">
            {topSold.map((stat, i) => (
              <div key={i} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span>{stat.name}</span>
                  <span>{stat.total_sold} unidades</span>
                </div>
                <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-green-500" style={{ width: `${(stat.total_sold / (topSold[0]?.total_sold || 1)) * 100}%` }}></div>
                </div>
              </div>
            ))}
            {topSold.length === 0 && <p className="text-xs text-white/20">Sin datos</p>}
          </div>
        </div>
        <div className="bg-[var(--card)] p-6 rounded-xl border border-[var(--border)]">
          <h3 className="text-lg font-bold mb-4">MENOS VENDIDOS</h3>
          <div className="space-y-4">
            {leastSold.map((stat, i) => (
              <div key={i} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span>{stat.name}</span>
                  <span>{stat.total_sold} unidades</span>
                </div>
                <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-red-500" style={{ width: `${(stat.total_sold / (topSold[0]?.total_sold || 1)) * 100}%` }}></div>
                </div>
              </div>
            ))}
            {leastSold.length === 0 && <p className="text-xs text-white/20">Sin datos</p>}
          </div>
        </div>
      </div>
    </div>
  );
}

function UsuariosSection() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('cashier');
  const [users, setUsers] = useState<any[]>([]);

  useEffect(() => { fetchUsers(); }, []);

  const fetchUsers = async () => {
    const res = await fetch('/api/users');
    setUsers(await res.json());
  };

  const handleCreate = async () => {
    await fetch('/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password, role }),
    });
    setUsername(''); setPassword(''); fetchUsers();
  };

  const handleDelete = async (id: number) => {
    await fetch(`/api/users/${id}`, { method: 'DELETE' });
    fetchUsers();
  };

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold tracking-tight">Gestión de Usuarios</h2>
      
      <div className="bg-[var(--card)] p-6 rounded-xl border border-[var(--border)] grid grid-cols-4 gap-4 items-end">
        <div>
          <label className="block text-xs uppercase text-white/40 mb-2">Usuario</label>
          <input value={username} onChange={e => setUsername(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white" />
        </div>
        <div>
          <label className="block text-xs uppercase text-white/40 mb-2">Password</label>
          <input type="password" value={password} onChange={e => setPassword(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white" />
        </div>
        <div>
          <label className="block text-xs uppercase text-white/40 mb-2">Tipo</label>
          <select value={role} onChange={e => setRole(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white">
            <option value="cashier">Cajero</option>
            <option value="admin">Admin</option>
          </select>
        </div>
        <button onClick={handleCreate} className="bg-[var(--accent)] hover:opacity-80 h-[42px] rounded-lg font-bold tracking-widest text-white">CREAR</button>
      </div>

      <div className="bg-[var(--card)] rounded-xl border border-[var(--border)] overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-white/5 text-xs uppercase tracking-widest text-white/40">
            <tr>
              <th className="px-6 py-4">Usuario</th>
              <th className="px-6 py-4">Tipo</th>
              <th className="px-6 py-4 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {users.map(user => (
              <tr key={user.id} className="hover:bg-white/5 transition-colors">
                <td className="px-6 py-4 text-sm">{user.username}</td>
                <td className="px-6 py-4 text-sm uppercase tracking-tighter">{user.role}</td>
                <td className="px-6 py-4 text-right space-x-2">
                  <button onClick={() => handleDelete(user.id)} className="bg-red-600/20 text-red-400 hover:bg-red-600/40 px-3 py-1 rounded text-xs">X</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function InventarioSection() {
  const [name, setName] = useState('');
  const [netContent, setNetContent] = useState('');
  const [containerWeight, setContainerWeight] = useState('');
  const [stock, setStock] = useState('');
  const [unit, setUnit] = useState('units');
  const [items, setItems] = useState<any[]>([]);
  const [search, setSearch] = useState('');

  useEffect(() => { fetchInventory(); }, []);

  const fetchInventory = async () => {
    const res = await fetch('/api/inventory');
    setItems(await res.json());
  };

  const handleCreate = async () => {
    await fetch('/api/inventory', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        name, 
        net_content: parseFloat(netContent), 
        container_weight: parseFloat(containerWeight), 
        stock: parseFloat(stock), 
        unit 
      }),
    });
    setName(''); setNetContent(''); setContainerWeight(''); setStock(''); fetchInventory();
  };

  const handleDelete = async (id: number) => {
    await fetch(`/api/inventory/${id}`, { method: 'DELETE' });
    fetchInventory();
  };

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold tracking-tight">Inventario de Insumos</h2>
      
      <div className="bg-[var(--card)] p-6 rounded-xl border border-[var(--border)] space-y-4">
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-xs uppercase text-white/40 mb-2">Nombre</label>
            <input value={name} onChange={e => setName(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white" placeholder="Ej: Ron" />
          </div>
          <div>
            <label className="block text-xs uppercase text-white/40 mb-2">Contenido Neto (g)</label>
            <input value={netContent} onChange={e => setNetContent(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white" />
          </div>
          <div>
            <label className="block text-xs uppercase text-white/40 mb-2">Peso Envase (g)</label>
            <input value={containerWeight} onChange={e => setContainerWeight(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white" />
          </div>
        </div>
        <div className="flex gap-4 items-end">
          <div className="flex-1">
            <label className="block text-xs uppercase text-white/40 mb-2">Stock</label>
            <input value={stock} onChange={e => setStock(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white" />
          </div>
          <div className="flex gap-2 bg-white/5 p-1 rounded-lg border border-white/10">
            <button onClick={() => setUnit('grams')} className={`px-4 py-2 rounded-md text-xs font-bold transition-all ${unit === 'grams' ? 'bg-[var(--accent)] text-white' : 'text-white/40'}`}>GRAMOS</button>
            <button onClick={() => setUnit('units')} className={`px-4 py-2 rounded-md text-xs font-bold transition-all ${unit === 'units' ? 'bg-[var(--accent)] text-white' : 'text-white/40'}`}>UNIDADES</button>
          </div>
          <button onClick={handleCreate} className="bg-[var(--accent)] hover:opacity-80 px-8 h-[42px] rounded-lg font-bold tracking-widest text-white">CREAR</button>
        </div>
      </div>

      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" size={18} />
          <input 
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full bg-[var(--card)] border border-[var(--border)] rounded-xl pl-12 pr-4 py-3 focus:outline-none focus:border-[var(--accent)] text-white" 
            placeholder="BUSCAR INSUMO" 
          />
        </div>
      </div>

      <div className="bg-[var(--card)] rounded-xl border border-[var(--border)] overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-white/5 text-xs uppercase tracking-widest text-white/40">
            <tr>
              <th className="px-6 py-4">Insumo</th>
              <th className="px-6 py-4">Stock</th>
              <th className="px-6 py-4">Unidad</th>
              <th className="px-6 py-4 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {items.filter(i => i.name.toLowerCase().includes(search.toLowerCase())).map(item => (
              <tr key={item.id} className="hover:bg-white/5 transition-colors">
                <td className="px-6 py-4 text-sm">{item.name}</td>
                <td className="px-6 py-4 text-sm font-mono">{item.stock}</td>
                <td className="px-6 py-4 text-sm uppercase text-white/40">{item.unit === 'grams' ? 'Gramos' : 'Unidades'}</td>
                <td className="px-6 py-4 text-right space-x-2">
                  <button onClick={() => handleDelete(item.id)} className="bg-red-600/20 text-red-400 hover:bg-red-600/40 px-3 py-1 rounded text-xs">Eliminar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ProductosSection() {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('BOTELLA');
  const [inventoryItems, setInventoryItems] = useState<any[]>([]);
  const [selectedInventory, setSelectedInventory] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [filter, setFilter] = useState('TODOS');
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchInventory();
    fetchProducts();
  }, []);

  const fetchInventory = async () => {
    const res = await fetch('/api/inventory');
    setInventoryItems(await res.json());
  };

  const fetchProducts = async () => {
    const res = await fetch('/api/products');
    setProducts(await res.json());
  };

  const addInventoryItem = () => {
    setSelectedInventory([...selectedInventory, { id: inventoryItems[0]?.id, quantity: 1 }]);
  };

  const handleCreate = async () => {
    await fetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        name, 
        price: parseFloat(price), 
        category, 
        image_url: '', 
        inventory_items: selectedInventory 
      }),
    });
    setName(''); setPrice(''); setSelectedInventory([]); fetchProducts();
  };

  const handleDelete = async (id: number) => {
    await fetch(`/api/products/${id}`, { method: 'DELETE' });
    fetchProducts();
  };

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold tracking-tight">Gestión de Productos</h2>
      
      <div className="bg-[var(--card)] p-6 rounded-xl border border-[var(--border)] space-y-6">
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-xs uppercase text-white/40 mb-2">Nombre del Producto</label>
            <input value={name} onChange={e => setName(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white" />
          </div>
          <div>
            <label className="block text-xs uppercase text-white/40 mb-2">Precio</label>
            <input value={price} onChange={e => setPrice(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white" />
          </div>
          <div>
            <label className="block text-xs uppercase text-white/40 mb-2">Categoría</label>
            <select value={category} onChange={e => setCategory(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white">
              <option>BOTELLA</option>
              <option>JARRA</option>
              <option>SHOT</option>
              <option>PACK</option>
              <option>PROMOCION</option>
              <option>OTROS</option>
            </select>
          </div>
        </div>

        <div className="space-y-4">
          <label className="block text-xs uppercase text-white/40">Insumos del Inventario</label>
          {selectedInventory.map((item, idx) => (
            <div key={idx} className="flex gap-4 items-center">
              <select 
                value={item.id} 
                onChange={e => {
                  const newItems = [...selectedInventory];
                  newItems[idx].id = parseInt(e.target.value);
                  setSelectedInventory(newItems);
                }}
                className="flex-1 bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white"
              >
                {inventoryItems.map(inv => <option key={inv.id} value={inv.id}>{inv.name}</option>)}
              </select>
              <input 
                type="number" 
                value={item.quantity} 
                onChange={e => {
                  const newItems = [...selectedInventory];
                  newItems[idx].quantity = parseFloat(e.target.value);
                  setSelectedInventory(newItems);
                }}
                className="w-24 bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white" 
              />
              <button onClick={() => setSelectedInventory(selectedInventory.filter((_, i) => i !== idx))} className="text-red-500"><Trash2 size={18} /></button>
            </div>
          ))}
          <button onClick={addInventoryItem} className="flex items-center gap-2 text-xs font-bold text-[var(--accent)] hover:opacity-80">
            <Plus size={16} /> AGREGAR INSUMO
          </button>
        </div>

        <button onClick={handleCreate} className="w-full bg-[var(--accent)] hover:opacity-80 py-3 rounded-lg font-bold tracking-widest text-white">GUARDAR NUEVO</button>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {products.filter(p => (filter === 'TODOS' || p.category === filter) && p.name.toLowerCase().includes(search.toLowerCase())).map(product => (
          <div key={product.id} className="bg-[var(--card)] p-4 rounded-xl border border-[var(--border)] flex gap-4 items-center group">
            <div className="w-16 h-16 bg-white/10 rounded-lg flex items-center justify-center">
              <ShoppingBag className="text-white/20" />
            </div>
            <div className="flex-1">
              <h4 className="font-bold text-sm">{product.name}</h4>
              <p className="text-xs text-[var(--accent)] font-mono">${product.price.toFixed(2)}</p>
            </div>
            <button onClick={() => handleDelete(product.id)} className="p-2 bg-red-600/20 text-red-500 rounded hover:bg-red-600/40 opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 size={14} /></button>
          </div>
        ))}
      </div>
    </div>
  );
}

function MesasSection() {
  const [name, setName] = useState('');
  const [tables, setTables] = useState<any[]>([]);
  const [showQrList, setShowQrList] = useState(false);
  const [editingTable, setEditingTable] = useState<any>(null);
  const constraintsRef = useRef(null);

  useEffect(() => { fetchTables(); }, []);

  const fetchTables = async () => {
    const res = await fetch('/api/tables');
    setTables(await res.json());
  };

  const getRandomColor = () => {
    const colors = ['#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff', '#00ffff', '#ffa500', '#800080'];
    return colors[Math.floor(Math.random() * colors.length)];
  };

  const handleCreate = async () => {
    await fetch('/api/tables', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, color: getRandomColor(), x: 0, y: 0 }),
    });
    setName(''); fetchTables();
  };

  const updateTable = async (id: number, data: any) => {
    await fetch(`/api/tables/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    fetchTables();
  };

  const handleDelete = async (id: number) => {
    if (confirm('¿Eliminar mesa?')) {
      await fetch(`/api/tables/${id}`, { method: 'DELETE' });
      fetchTables();
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold tracking-tight">Diseño de Planta / Mesas</h2>
        <button 
          onClick={() => setShowQrList(true)}
          className="bg-white/5 hover:bg-white/10 px-6 py-2 rounded-xl flex items-center gap-2 text-xs font-bold border border-white/10"
        >
          <QrCode size={18} /> LISTA QR
        </button>
      </div>
      
      <div className="bg-[var(--card)] p-6 rounded-xl border border-[var(--border)] flex gap-4 items-end">
        <div className="flex-1">
          <label className="block text-xs uppercase text-white/40 mb-2">Nombre de Mesa</label>
          <input value={name} onChange={e => setName(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white" placeholder="Mesa 01" />
        </div>
        <button onClick={handleCreate} className="bg-[var(--accent)] hover:opacity-80 px-8 h-[42px] rounded-lg font-bold tracking-widest text-white">CREAR</button>
      </div>

      <div 
        ref={constraintsRef}
        className="bg-[var(--card)] p-8 rounded-2xl border border-[var(--border)] min-h-[600px] relative overflow-hidden shadow-inner"
      >
        {tables.map(table => (
          <motion.div 
            key={table.id} 
            drag
            dragConstraints={constraintsRef}
            dragMomentum={false}
            initial={{ x: table.x, y: table.y }}
            onDragEnd={(_, info) => {
              updateTable(table.id, { x: info.point.x - (constraintsRef.current as any).getBoundingClientRect().left, y: info.point.y - (constraintsRef.current as any).getBoundingClientRect().top });
            }}
            className="absolute w-40 aspect-video rounded-xl flex items-center justify-center group shadow-2xl cursor-move z-10"
            style={{ backgroundColor: table.color }}
          >
            <span className="font-bold text-white drop-shadow-md pointer-events-none">{table.name}</span>
            
            {/* Controls */}
            <button 
              onClick={() => handleDelete(table.id)}
              className="absolute top-2 right-2 p-1 bg-black/40 rounded opacity-0 group-hover:opacity-100 transition-all text-white hover:bg-red-600"
            >
              <X size={12} />
            </button>
            <button 
              onClick={() => setEditingTable(table)}
              className="absolute bottom-2 left-2 p-1 bg-black/40 rounded opacity-0 group-hover:opacity-100 transition-all text-white hover:bg-blue-600"
            >
              <Edit size={12} />
            </button>
            <div className="absolute bottom-2 right-2 p-1 bg-black/40 rounded opacity-0 group-hover:opacity-100 transition-all text-white">
              <label className="cursor-pointer">
                <Palette size={12} />
                <input 
                  type="color" 
                  className="hidden" 
                  onChange={(e) => updateTable(table.id, { color: e.target.value })}
                />
              </label>
            </div>
          </motion.div>
        ))}
      </div>

      {/* QR List Modal */}
      <AnimatePresence>
        {showQrList && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setShowQrList(false)} />
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="relative bg-[var(--card)] border border-[var(--border)] rounded-3xl w-full max-w-4xl p-8 max-h-[80vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-xl font-bold uppercase tracking-widest">Lista de Enlaces QR</h3>
                <button onClick={() => setShowQrList(false)}><X /></button>
              </div>
              <div className="grid grid-cols-2 gap-6">
                {tables.map(t => (
                  <div key={t.id} className="bg-white/5 p-4 rounded-xl border border-white/10 flex items-center gap-4">
                    <div className="w-24 h-24 bg-white p-2 rounded-lg">
                      <img src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(t.qr_code)}`} className="w-full h-full" referrerPolicy="no-referrer" />
                    </div>
                    <div className="flex-1 overflow-hidden">
                      <p className="font-bold text-sm mb-1">{t.name}</p>
                      <p className="text-[10px] text-white/40 break-all mb-2">{t.qr_code}</p>
                      <button 
                        onClick={() => window.open(t.qr_code, '_blank')}
                        className="text-[10px] font-bold text-[var(--accent)] hover:underline"
                      >
                        ABRIR ENLACE
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Edit Table Modal */}
      <AnimatePresence>
        {editingTable && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setEditingTable(null)} />
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="relative bg-[var(--card)] border border-[var(--border)] rounded-3xl w-full max-w-md p-8">
              <h3 className="text-xl font-bold mb-6">Editar Mesa</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs uppercase text-white/40 mb-2">Nuevo Nombre</label>
                  <input 
                    defaultValue={editingTable.name} 
                    id="edit-table-name"
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white" 
                  />
                </div>
                <button 
                  onClick={() => {
                    const name = (document.getElementById('edit-table-name') as HTMLInputElement).value;
                    updateTable(editingTable.id, { name });
                    setEditingTable(null);
                  }}
                  className="w-full bg-[var(--accent)] py-3 rounded-xl font-bold"
                >
                  GUARDAR CAMBIOS
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function HerramientasSection() {
  const { setThemeByName, currentThemeName } = useTheme();

  const handleReset = async () => {
    if (confirm('¿Estás seguro de resetear de fábrica? Se borrará todo excepto usuarios.')) {
      await fetch('/api/tools/reset', { method: 'POST' });
      alert('Sistema reseteado');
    }
  };

  return (
    <div className="space-y-12">
      <section className="space-y-6">
        <h3 className="text-xl font-bold border-b border-white/10 pb-4">TEMAS</h3>
        <div className="grid grid-cols-5 gap-4">
          {['default', 'blue', 'green', 'purple', 'gold'].map(t => (
            <button 
              key={t}
              onClick={() => setThemeByName(t)}
              className={`p-6 rounded-2xl border-2 transition-all flex flex-col items-center gap-3 ${currentThemeName === t ? 'border-[var(--accent)] bg-white/5' : 'border-white/10 hover:border-white/20'}`}
            >
              <div className={`w-12 h-12 rounded-full shadow-inner ${t === 'default' ? 'bg-red-600' : t === 'blue' ? 'bg-blue-600' : t === 'green' ? 'bg-green-600' : t === 'purple' ? 'bg-purple-600' : 'bg-yellow-600'}`}></div>
              <span className="text-xs font-bold uppercase tracking-widest">{t}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="space-y-6">
        <h3 className="text-xl font-bold border-b border-white/10 pb-4 text-white">SISTEMA</h3>
        <div className="grid grid-cols-2 gap-4">
          <button onClick={handleReset} className="bg-red-600/10 hover:bg-red-600/20 p-6 rounded-2xl border border-red-600/20 text-left">
            <h4 className="font-bold text-red-500 mb-1">RESET DE FÁBRICA</h4>
            <p className="text-xs text-red-500/60">Elimina todo excepto los usuarios</p>
          </button>
        </div>
      </section>
    </div>
  );
}
