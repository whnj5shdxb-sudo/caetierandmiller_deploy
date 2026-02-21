export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  material: string;
  image: string;
}

export const products: Product[] = [
  {
    id: 'p1',
    name: 'Heritage Tourbillon',
    description: 'A masterpiece of Swiss watchmaking with hand‑engraved components.',
    price: 125000,
    material: '18K Yellow Gold',
    image: 'https://placehold.co/800x600?text=Heritage+Tourbillon',
  },
  {
    id: 'p2',
    name: 'Aurora Diamond Necklace',
    description: 'Exquisite diamonds set in a timeless pendant.',
    price: 87000,
    material: 'Platinum',
    image: 'https://placehold.co/800x600?text=Aurora+Diamond+Necklace',
  },
  {
    id: 'p3',
    name: 'Titanium Cufflinks',
    description: 'Modern design meets classic style.',
    price: 3200,
    material: 'Titanium',
    image: 'https://placehold.co/800x600?text=Titanium+Cufflinks',
  },
];