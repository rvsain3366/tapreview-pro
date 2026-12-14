export type ShopLink = { id?: string; shop_id?: string; title: string; url: string; icon?: string; sort_order?: number };
export type Shop = { id: string; name: string; slug: string; shop_category?: string; consultation_fee?: number; upi_id?: string; secret_pin?: string; owner_name: string; mobile: string; logo_url: string; address: string; google_review_url: string; whatsapp_url: string; instagram_url: string; facebook_url: string; youtube_url: string; website_url: string; created_at?: string; links?: ShopLink[] };
export const emptyShop = (): Omit<Shop,'id'> => ({name:'',slug:'',shop_category:'Kirana Store (किराना)',consultation_fee:0,upi_id:'',secret_pin:'1234',owner_name:'',mobile:'',logo_url:'',address:'',google_review_url:'',whatsapp_url:'',instagram_url:'',facebook_url:'',youtube_url:'',website_url:'',links:[]});
export const slugify = (s:string) => s.toLowerCase().trim().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');

export const SHOP_CATEGORIES = [
  'Kirana Store (किराना)',
  'General Store / Cosmetics / Garments',
  'Kirana / General Store',
  'Medical / Pharmacy',
  'Hospital / Clinic',
  'Advocate / Lawyer',
  'Doctor / Consultation',
  'CA / Tax Consultant',
  'Shoe & Footwear Store',
  'Kapde / Garments Shop',
  'Saree Showroom',
  'Confectionery / Bakery',
  'Egg / Poultry Shop',
  'Burger / Fast Food',
  'Pakoda / Samosa / Momos Cart',
  'Sweet Shop (मिठाई)',
  'Hair Salon',
  'Beauty Parlour',
  'Hotel / Lodge',
  'Dharamshala',
  'Dhaba / Restaurant',
  'Sports Shop',
  'Flex & Printing Shop',
  'Tyre Shop',
  'Fruit & Vegetable Shop',
  'Jewellery Shop',
  'Tile & Sanitary Shop',
  'Paint & Hardware Shop',
  'Mobile & Accessories Shop',
  'Spare Parts / Auto Shop',
  'Electric & Electronics Shop',
];
