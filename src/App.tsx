tsx
import { useEffect, useState } from 'react';
import { supabase, configured } from './lib/supabase';
import { emptyShop, slugify } from './lib/types';

const ADMIN_EMAIL = 'rvsaini35184@gmail.com';
const COMMISSION = 100;

export default function App() {
  const [session, setSession] = useState<any>(null);
  const [shops, setShops] = useState<any[]>([]);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [reviewUrl, setReviewUrl] = useState('');

  useEffect(() => {
    if (!configured) return;
    supabase!.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: { subscription } } = supabase!.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => { if (session) load(); }, [session]);

  const userEmail = (session?.user?.email || '').toLowerCase();
  const isAdmin = userEmail === ADMIN_EMAIL.toLowerCase();

  async function load() {
    const { data } = await supabase!.from('shops').select('*').order('created_at', { ascending: false });
    const all = data || [];
    setShops(isAdmin ? all : all.filter((s: any) => (s.created_by_email || '').toLowerCase() === userEmail));
  }

  async function login(e: any) {
    e.preventDefault();
    const { error } = await supabase!.auth.signInWithPassword({ email, password });
    if (error) alert(error.message);
  }

  async function addShop(e: any) {
    e.preventDefault();
    const payload = { ...emptyShop(), name, slug: slugify(name), mobile, google_review_url: reviewUrl, created_by_email: userEmail, commission_amount: isAdmin ? 0 : COMMISSION };
    const { error } = await supabase!.from('shops').insert(payload);
    if (error) alert(error.message);
    else { setName(''); setMobile(''); setReviewUrl(''); load(); alert('Shop Added!'); }
  }

  if (!session) return (
    <div style={{ padding: 30, maxWidth: 400, margin: '50px auto', fontFamily: 'sans-serif' }}>
      <h2>TapReview Pro Login</h2>
      <form onSubmit={login} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <input placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required style={{ padding: 10 }} />
        <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} required style={{ padding: 10 }} />
        <button style={{ padding: 12, background: '#2563eb', color: '#fff', border: 0 }}>Login</button>
      </form>
    </div>
  );

  const workers: any[] = Object.values(shops.reduce((acc: any, s: any) => {
    const w = s.created_by_email || '';
    if (!w || w.toLowerCase() === ADMIN_EMAIL.toLowerCase()) return acc;
    if (!acc[w]) acc[w] = { email: w, count: 0, money: 0 };
    acc[w].count += 1;
    acc[w].money += Number(s.commission_amount || COMMISSION);
    return acc;
  }, {}));

  return (
    <div style={{ padding: 20, maxWidth: 900, margin: '0 auto', fontFamily: 'sans-serif' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>{isAdmin ? 'Admin Dashboard (All Team)' : 'Worker Dashboard'}</h2>
        <button onClick={() => supabase!.auth.signOut()} style={{ padding: '8px 15px' }}>Logout</button>
      </div>

      {!isAdmin && (
        <div style={{ background: '#dcfce7', padding: 15, borderRadius: 8, marginBottom: 20 }}>
          <b>My Shops:</b> {shops.length} | <b>My Commission:</b> ₹{shops.length * COMMISSION}
        </div>
      )}

      {isAdmin && (
        <div style={{ background: '#f1f5f9', padding: 15, borderRadius: 8, marginBottom: 20 }}>
          <h3>Workers & Commission</h3>
          {workers.length === 0 ? <p>No worker data yet.</p> : workers.map((w: any) => (
            <div key={w.email} style={{ padding: '5px 0', borderBottom: '1px solid #cbd5e1' }}>
              <b>{w.email}</b> — {w.count} Shops — <b>₹{w.money}</b>
            </div>
          ))}
        </div>
      )}

      <form onSubmit={addShop} style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 20 }}>
        <input placeholder="Shop Name" value={name} onChange={e => setName(e.target.value)} required style={{ padding: 10 }} />
        <input placeholder="Mobile" value={mobile} onChange={e => setMobile(e.target.value)} style={{ padding: 10 }} />
        <input placeholder="Google Review Link" value={reviewUrl} onChange={e => setReviewUrl(e.target.value)} style={{ padding: 10 }} />
        <button style={{ padding: '10px 20px', background: '#16a34a', color: '#fff', border: 0 }}>+ Add Shop</button>
      </form>

      <table width="100%" border={1} cellPadding={10} style={{ borderCollapse: 'collapse' }}>
        <thead><tr><th>Shop</th><th>Mobile</th>{isAdmin && <th>Worker</th>}<th>Link</th></tr></thead>
        <tbody>
          {shops.map(s => (
            <tr key={s.id}>
              <td>{s.name}</td><td>{s.mobile}</td>{isAdmin && <td>{s.created_by_email}</td>}
              <td><a href={`/shop/${s.slug}`} target="_blank">Open Page</a></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
