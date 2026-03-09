import React, { useState } from 'react';
import { motion } from 'motion/react';

interface LoginProps {
  onLogin: (user: any) => void;
}

export default function Login({ onLogin }: LoginProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (data.success) {
        onLogin(data.user);
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Error de conexión');
    }
  };

  return (
    <div 
      className="min-h-screen flex items-center justify-center bg-cover bg-center relative"
      style={{ backgroundImage: 'url("/fondo.png")' }}
    >
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm"></div>
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 bg-black/60 p-8 rounded-2xl border border-white/10 w-full max-w-md backdrop-blur-md shadow-2xl text-center"
      >
        <img src="/logo.png" alt="Logo" className="mx-auto w-32 h-32 mb-4 object-contain" referrerPolicy="no-referrer" />
        <h1 className="text-3xl font-bold tracking-widest mb-8 text-white">BIENVENIDO</h1>
        
        <form onSubmit={handleLogin} className="space-y-6">
          <div className="text-left">
            <label className="block text-xs uppercase tracking-widest text-white/60 mb-2">Usuario</label>
            <input 
              type="text" 
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-red-500 transition-colors"
              placeholder="Ingresa tu usuario"
            />
          </div>
          
          <div className="text-left">
            <label className="block text-xs uppercase tracking-widest text-white/60 mb-2">Contraseña</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
              className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-red-500 transition-colors"
              placeholder="••••••••"
            />
          </div>

          {error && <p className="text-red-500 text-sm">{error}</p>}

          <button 
            type="submit"
            className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-4 rounded-lg tracking-widest transition-all transform hover:scale-[1.02] active:scale-[0.98]"
          >
            INGRESAR
          </button>
        </form>
      </motion.div>
    </div>
  );
}
