import React, { useState, useEffect } from 'react';
import { supabase } from './lib/supabase';
const COMPANY_UPI_ID = "9467235184-4@ybl";
const COMPANY_NAME = "Ravkirkesh - Tag Review Pro";
const ADVANCE_AMOUNT = 99;
export default function ReferralOrderForm() {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [loading, setLoading] = useState(false);
  const [generatedCode, setGeneratedCode] = useState('');

  const [formData, setFormData] = useState({
    referralcode: '',
    referrername: '',
    referrerphone: '',
    referrercity: '',
    referrerupi: '',
    shopname: '',
    shopcategory: 'Furniture Shop',
    shopownerphone: '',
    shopcityaddress: '',
    advanceutr: ''
  });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const refParam = params.get('ref');
    if (refParam) {
      setFormData(prev => ({ ...prev, referralcode: refParam.toUpperCase() }));
    }
  }, []);

  const upiLink = `upi://pay?pa=${COMPANY_UPI_ID}&pn=${encodeURIComponent(COMPANY_NAME)}&am=${ADVANCE_AMOUNT}&cu=INR&tn=${encodeURIComponent('TagReviewPro Advance')}`;
      const qrImageUrl = ['https:/', 'api' + '.qrserver.com', 'v1', 'create-qr-code', '?size=240x240&data=' + encodeURIComponent(upiLink)].join('/');

  const handleNextToPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.shopname || !formData.shopownerphone || !formData.shopcityaddress) {
      alert("कृपया दुकान की पूरी जानकारी भरें।");
      return;
    }
    setStep(2);
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.advanceutr.trim().length < 6) {
      alert("कृपया ₹99 पेमेंट का सही UTR / Transaction नंबर डालें।");
      return;
    }

    setLoading(true);
    const finalRefCode = formData.referralcode.trim() ? formData.referralcode.trim().toUpperCase() : 'DIRECT';

    const { data, error } = await supabase!
      .from('referralorders')
      .insert([
        {
          referralcode: finalRefCode,
          referrername: formData.referrername || 'Direct Order',
          referrerphone: formData.referrerphone || formData.shopownerphone,
          referrercity: formData.referrercity || formData.shopcityaddress,
          referrerupi: formData.referrerupi,
          shopname: formData.shopname,
          shopcategory: formData.shopcategory,
          shopownerphone: formData.shopownerphone,
          shopcityaddress: formData.shopcityaddress,
          totalprice: 699,
          advancepaid: 99,
          balancedue: 600,
          advanceutr: formData.advanceutr.trim()
        }
      ])
      .select('generatedshopcode')
      .single();

    setLoading(false);
    if (error) {
      alert("ऑर्डर सेव करने में समस्या आई: " + error.message);
    } else {
      setGeneratedCode(data?.generatedshopcode || '');
      setStep(3);
    }
  };

  const shareLink = `${window.location.origin}/?ref=${generatedCode}`;
  const whatsappMessage = `नमस्ते! मैंने अपनी दुकान *${formData.shopname}* के लिए *Tag Review Pro* का स्मार्ट Google रिव्यू QR लगवाया है। आप भी नीचे दिए लिंक से ऑर्डर करें:\n${shareLink}\nमेरा रेफरल कोड: *${generatedCode}*`;

  return (
    <div className="max-w-lg mx-auto bg-white p-6 rounded-2xl shadow-lg border border-gray-200 my-6">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Tag Review Pro - QR ऑर्डर</h2>
        <p className="text-sm text-gray-500 mt-1">कुल कीमत: ₹699 (अभी सिर्फ ₹99 एडवांस, बाकी ₹600 QR लगने के बाद)</p>
      </div>

      {step === 1 && (
        <form onSubmit={handleNextToPayment} className="space-y-4">
          <div className="bg-blue-50 p-4 rounded-xl border border-blue-200 space-y-3">
            <h3 className="font-semibold text-blue-900 text-sm">1. रेफर करने वाले की जानकारी (अगर किसी ने रेफर किया है)</h3>
            <input
              type="text"
              placeholder="रेफरल कोड (जैसे: TRP-SHA3210)"
              className="w-full p-2.5 border rounded-lg uppercase font-semibold bg-white"
              value={formData.referralcode}
              onChange={(e) => setFormData({ ...formData, referralcode: e.target.value })}
            />
            {formData.referralcode.trim() !== '' && (
              <>
                <input
                  type="text"
                  required
                  placeholder="रेफर करने वाले का नाम *"
                  className="w-full p-2.5 border rounded-lg bg-white"
                  value={formData.referrername}
                  onChange={(e) => setFormData({ ...formData, referrername: e.target.value })}
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="tel"
                    required
                    placeholder="रेफरर मोबाइल नंबर *"
                    className="w-full p-2.5 border rounded-lg bg-white"
                    value={formData.referrerphone}
                    onChange={(e) => setFormData({ ...formData, referrerphone: e.target.value })}
                  />
                  <input
                    type="text"
                    required
                    placeholder="रेफरर शहर / जगह *"
                    className="w-full p-2.5 border rounded-lg bg-white"
                    value={formData.referrercity}
                    onChange={(e) => setFormData({ ...formData, referrercity: e.target.value })}
                  />
                </div>
                <input
                  type="text"
                  placeholder="रेफरर की UPI ID (₹50 रिवॉर्ड पाने के लिए)"
                  className="w-full p-2.5 border rounded-lg bg-white"
                  value={formData.referrerupi}
                  onChange={(e) => setFormData({ ...formData, referrerupi: e.target.value })}
                />
              </>
            )}
          </div>

          <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-3">
            <h3 className="font-semibold text-gray-800 text-sm">2. नई दुकान की जानकारी (जहाँ QR लगाना है)</h3>
            <input
              type="text"
              required
              placeholder="दुकान का नाम (जैसे: शर्मा फर्नीचर) *"
              className="w-full p-2.5 border rounded-lg bg-white"
              value={formData.shopname}
              onChange={(e) => setFormData({ ...formData, shopname: e.target.value })}
            />
            <select
              className="w-full p-2.5 border rounded-lg bg-white"
              value={formData.shopcategory}
              onChange={(e) => setFormData({ ...formData, shopcategory: e.target.value })}
            >
              <option value="Furniture Shop">Furniture Shop (फर्नीचर)</option>
              <option value="Kirana / General Store">Kirana / General Store</option>
              <option value="Medical / Pharmacy">Medical / Pharmacy</option>
              <option value="Shoe / Garments">Shoe / Garments</option>
              <option value="Restaurant / Cafe">Restaurant / Cafe</option>
              <option value="Other">अन्य दुकान (Other)</option>
            </select>
            <input
              type="tel"
              required
              placeholder="दुकानदार का मोबाइल नंबर *"
              className="w-full p-2.5 border rounded-lg bg-white"
              value={formData.shopownerphone}
              onChange={(e) => setFormData({ ...formData, shopownerphone: e.target.value })}
            />
            <input
              type="text"
              required
              placeholder="दुकान का पूरा पता और शहर *"
              className="w-full p-2.5 border rounded-lg bg-white"
              value={formData.shopcityaddress}
              onChange={(e) => setFormData({ ...formData, shopcityaddress: e.target.value })}
            />
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl transition"
          >
            आगे बढ़ें: ₹99 एडवांस पेमेंट करें →
          </button>
        </form>
      )}

      {step === 2 && (
        <form onSubmit={handleSubmitOrder} className="space-y-4 text-center">
          <div className="bg-green-50 border border-green-200 p-4 rounded-xl">
            <p className="font-bold text-green-900 text-lg">₹99 एडवांस पेमेंट करें</p>
            <p className="text-xs text-green-700 mb-3">UPI ID: {COMPANY_UPI_ID}</p>
            
            <div className="flex justify-center my-3">
              <img src={qrImageUrl} alt="Pay 99 QR" className="w-48 h-48 border-4 border-white rounded-xl shadow" />
            </div>

            <a
              href={upiLink}
              className="inline-block bg-green-600 hover:bg-green-700 text-white text-sm font-semibold px-5 py-2.5 rounded-lg shadow mt-2"
            >
              📱 GPay / PhonePe / Paytm से ₹99 भरें
            </a>
          </div>

          <div className="text-left space-y-2">
            <label className="block text-sm font-semibold text-gray-700">
              पेमेंट करने के बाद 12-अंकों का UTR / Transaction ID डालें: *
            </label>
            <input
              type="text"
              required
              placeholder="उदाहरण: 432198765432"
              className="w-full p-3 border-2 border-blue-400 rounded-xl font-mono text-center text-lg"
              value={formData.advanceutr}
              onChange={(e) => setFormData({ ...formData, advanceutr: e.target.value })}
            />
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="w-1/3 bg-gray-200 text-gray-800 font-semibold py-3 rounded-xl"
            >
              ← पीछे
            </button>
            <button
              type="submit"
              disabled={loading}
              className="w-2/3 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl"
            >
              {loading ? "सेव हो रहा है..." : "✅ ऑर्डर कन्फर्म करें"}
            </button>
          </div>
        </form>
      )}

      {step === 3 && (
        <div className="text-center py-4 space-y-4">
          <div className="text-5xl">🎉</div>
          <h3 className="text-xl font-bold text-green-700">ऑर्डर कन्फर्म हो गया!</h3>
          
          {generatedCode && (
            <div className="bg-blue-50 border-2 border-blue-300 p-4 rounded-xl space-y-2">
              <p className="text-xs text-blue-800 font-semibold">आपकी दुकान का नया रेफरल कोड बन गया है:</p>
              <div className="text-2xl font-mono font-extrabold text-blue-900 tracking-wider bg-white py-2 rounded-lg border">
                {generatedCode}
              </div>
              <p className="text-xs text-gray-600">
                इस कोड से 5 दुकानें जुड़वाने और QR एक्टिवेट होने पर आपको <b>₹50 प्रति दुकान (₹250+)</b> मिलेंगे!
              </p>
              <a
                href={`https://whatsapp.com{encodeURIComponent(whatsappMessage)}`}

                rel="noopener noreferrer"
                className="inline-block w-full bg-green-600 hover:bg-green-700 text-white font-bold py-2.5 rounded-lg text-sm mt-2"
              >
                📲 WhatsApp पर अपना रेफरल लिंक शेयर करें
              </a>
            </div>
          )}

          <button
            onClick={() => {
              setStep(1);
              setGeneratedCode('');
              setFormData({ ...formData, shopname: '', shopownerphone: '', shopcityaddress: '', advanceutr: '' });
            }}
            className="text-blue-600 underline text-sm font-semibold"
          >
            + एक और दुकान का ऑर्डर डालें
          </button>
        </div>
      )}
    </div>
  );
}
