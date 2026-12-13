import React, { useEffect, useState } from 'react';
import { supabase } from './lib/supabase';

export default function AdminReferralPanel() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    setLoading(true);
    const { data, error } = await supabase!
      .from('referralorders')
      .select('*')
      .order('createdat', { ascending: false });

    if (!error && data) setOrders(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const toggleStatus = async (id: string, field: string, currentValue: boolean) => {
    const { error } = await supabase!
      .from('referralorders')
      .update({ [field]: !currentValue })
      .eq('id', id);

    if (!error) fetchOrders();
  };

  const markReferralPaid = async (referralCode: string, unpaidIds: string[]) => {
    const utr = prompt(`रेफरल कोड ${referralCode} को भेजे गए पेमेंट का UTR / Transaction नंबर लिखें:`);
    if (!utr) return;

    const { error } = await supabase!
      .from('referralorders')
      .update({ isreferralpaid: true, payoututr: utr })
      .in('id', unpaidIds);

    if (!error) {
      alert("पेआउट सफलतापूर्वक Paid मार्क हो गया!");
      fetchOrders();
    }
  };

  const groupedReferrers = orders.reduce((acc: any, order) => {
    const code = order.referralcode;
    if (!code || code === 'DIRECT') return acc;

    if (!acc[code]) {
      acc[code] = {
        code,
        name: order.referrername,
        phone: order.referrerphone,
        city: order.referrercity,
        upi: order.referrerupi || 'Not Provided',
        totalOrders: 0,
        verifiedOrders: 0,
        unpaidVerifiedIds: []
      };
    }
    acc[code].totalOrders += 1;
    if (order.isqractivated && order.isfullpaymentreceived) {
      acc[code].verifiedOrders += 1;
      if (!order.isreferralpaid) {
        acc[code].unpaidVerifiedIds.push(order.id);
      }
    }
    return acc;
  }, {});

  const referrerList = Object.values(groupedReferrers);

  if (loading) return <div className="p-6 text-center">डेटा लोड हो रहा है...</div>;

  return (
    <div className="space-y-8 p-4 max-w-6xl mx-auto">
      <div className="bg-white p-5 rounded-2xl shadow border border-gray-200">
        <h2 className="text-xl font-bold text-gray-800 mb-1">💰 रेफरल पेआउट समरी (न्यूनतम 5 वेरिफाइड ऑर्डर अनिवार्य)</h2>
        <p className="text-xs text-gray-500 mb-4">जब किसी दुकानदार के कम से कम 5 ऑर्डर पर QR लग जाएगा और पूरी पेमेंट आ जाएगी, तभी Pay बटन हरा होगा।</p>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left border-collapse">
            <thead>
              <tr className="bg-gray-100 text-gray-700 border-b">
                <th className="p-3">रेफर करने वाला दुकानदार</th>
                <th className="p-3">मोबाइल व जगह (Location)</th>
                <th className="p-3">रेफरल कोड व UPI</th>
                <th className="p-3 text-center">वेरिफाइड ऑर्डर</th>
                <th className="p-3 text-right">बनती हुई राशि</th>
                <th className="p-3 text-center">एक्शन</th>
              </tr>
            </thead>
            <tbody>
              {referrerList.map((ref: any) => {
                const isEligible = ref.verifiedOrders >= 5;
                const payableAmount = ref.unpaidVerifiedIds.length * 50;

                return (
                  <tr key={ref.code} className={`border-b ${isEligible && payableAmount > 0 ? 'bg-green-50' : ''}`}>
                    <td className="p-3 font-bold text-gray-800">{ref.name}</td>
                    <td className="p-3">
                      <div>📞 <a href={`tel:${ref.phone}`} className="text-blue-600 underline">{ref.phone}</a></div>
                      <div className="text-xs text-gray-600">📍 {ref.city}</div>
                    </td>
                    <td className="p-3">
                      <span className="bg-blue-100 text-blue-800 px-2 py-0.5 rounded font-mono font-bold text-xs">{ref.code}</span>
                      <div className="text-xs text-gray-600 mt-1">UPI: <b>{ref.upi}</b></div>
                    </td>
                    <td className="p-3 text-center">
                      <span className={`font-bold px-2.5 py-1 rounded-full text-xs ${isEligible ? 'bg-green-600 text-white' : 'bg-yellow-100 text-yellow-800'}`}>
                        {ref.verifiedOrders} / 5 (कुल: {ref.totalOrders})
                      </span>
                    </td>
                    <td className="p-3 text-right font-bold text-base text-gray-900">
                      ₹{payableAmount}
                    </td>
                    <td className="p-3 text-center">
                      {isEligible && payableAmount > 0 ? (
                        <button
                          onClick={() => markReferralPaid(ref.code, ref.unpaidVerifiedIds)}
                          className="bg-green-600 hover:bg-green-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold shadow"
                        >
                          Pay ₹{payableAmount} & Mark Paid
                        </button>
                      ) : payableAmount === 0 && ref.verifiedOrders >= 5 ? (
                        <span className="text-green-700 font-bold text-xs">✅ Paid</span>
                      ) : (
                        <span className="text-gray-400 text-xs">🔒 {5 - ref.verifiedOrders} ऑर्डर बाकी</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-white p-5 rounded-2xl shadow border border-gray-200">
        <h2 className="text-xl font-bold text-gray-800 mb-4">📋 सभी रेफरल ऑर्डर और नई दुकानों के जनरेट हुए कोड</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left border-collapse">
            <thead>
              <tr className="bg-gray-100 text-gray-700 border-b">
                <th className="p-3">नई दुकान की डिटेल व उसका नया कोड</th>
                <th className="p-3">रेफर किया गया (Referrer)</th>
                <th className="p-3">₹99 एडवांस (UTR)</th>
                <th className="p-3">एडमिन वेरिफिकेशन (टिक करें)</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id} className="border-b hover:bg-gray-50">
                  <td className="p-3">
                    <div className="font-bold text-gray-900">{order.shopname} <span className="text-xs font-normal text-gray-500">({order.shopcategory})</span></div>
                    <div className="text-xs text-gray-600">📞 {order.shopownerphone} | 📍 {order.shopcityaddress}</div>
                                        {order.generatedshopcode && (
                      <div className="mt-1.5 flex flex-wrap items-center gap-2">
                        <span className="bg-purple-100 text-purple-800 text-xs font-mono font-bold px-2 py-0.5 rounded">
                          कोड: {order.generatedshopcode}
                        </span>
                        <a
                          href={['https:/', 'api' + '.whatsapp.com', 'send?phone=91' + order.shopownerphone.replace(/\D/g, '').slice(-10) + '&text=' + encodeURIComponent(`नमस्ते ${order.shopname} जी! आपकी दुकान पर Tag Review Pro QR लग गया है। आपका रेफरल कोड *${order.generatedshopcode}* है। अपने लिंक (${window.location.origin}/?ref=${order.generatedshopcode}) से 5 दुकानें जोड़ें और ₹50 प्रति दुकान पाएं!`)].join('/')}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-green-600 text-white text-xs font-bold px-2.5 py-1 rounded shadow"
                        >
                          📲 WhatsApp कोड भेजें
                        </a>
                      </div>
                    )}
                    
                  </td>
                  <td className="p-3">
                    <div className="font-semibold text-gray-800">{order.referrername} ({order.referralcode})</div>
                    <div className="text-xs text-gray-600">📞 {order.referrerphone} | 📍 {order.referrercity}</div>
                  </td>
                  <td className="p-3">
                    <div className="font-mono text-xs bg-gray-100 p-1 rounded border">UTR: {order.advanceutr}</div>
                    <div className="text-xs text-gray-500 mt-1">बाकी लेने हैं: <b>₹{order.balancedue}</b></div>
                  </td>
                  <td className="p-3 space-y-1.5">
                    <label className="flex items-center gap-2 cursor-pointer text-xs">
                      <input
                        type="checkbox"
                        checked={order.isadvanceverified}
                        onChange={() => toggleStatus(order.id, 'isadvanceverified', order.isadvanceverified)}
                      />
                      <span>1. ₹99 एडवांस बैंक में आ गए</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-blue-800">
                      <input
                        type="checkbox"
                        checked={order.isqractivated}
                        onChange={() => toggleStatus(order.id, 'isqractivated', order.isqractivated)}
                      />
                      <span>2. QR कोड लग गया (Active)</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-green-800">
                      <input
                        type="checkbox"
                        checked={order.isfullpaymentreceived}
                        onChange={() => toggleStatus(order.id, 'isfullpaymentreceived', order.isfullpaymentreceived)}
                      />
                      <span>3. बाकी ₹600 भी मिल गए (Full Paid)</span>
                    </label>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

