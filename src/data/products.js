export const categories = [
    { id: 'vegetables', name: 'Vegetables', icon: 'Carrot' },
    { id: 'fruits', name: 'Fruits', icon: 'Apple' },
];

export const products = [
    // Vegetables
    {
        id: 101,
        name: 'Onion',
        category: 'vegetables',
        price: 45,
        unit: 'kg',
        image: 'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?auto=format&fit=crop&w=300&q=80',
        description: 'Fresh red onions, essential for Indian cooking.'
    },
    {
        id: 102,
        name: 'Tomato',
        category: 'vegetables',
        price: 80,
        unit: 'kg',
        image: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=300&q=80',
        description: 'Ripe and juicy red tomatoes.'
    },
    {
        id: 103,
        name: 'Potato',
        category: 'vegetables',
        price: 40,
        unit: 'kg',
        image: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=300&q=80',
        description: 'Starchy potatoes, a kitchen staple.'
    },
    {
        id: 104,
        name: 'Green Chilli',
        category: 'vegetables',
        price: 65,
        unit: 'kg',
        // Swapped to a more generic green pepper/chilli image
        image: '/green-chilli.png',
        description: 'Spicy green chillies to add heat to your dishes.'
    },
    {
        id: 105,
        name: 'Beetroot',
        category: 'vegetables',
        price: 55,
        unit: 'kg',
        // Swapped ID
        image: '/beetroot.png',
        description: 'Fresh beetroot, rich in iron.'
    },
    {
        id: 106,
        name: 'Raw Banana/Plantain',
        category: 'vegetables',
        price: 15,
        unit: 'kg',
        // Swapped ID for green banana
        image: '/raw-banana.png',
        description: 'Green raw bananas, perfect for chips and curries.'
    },
    {
        id: 107,
        name: 'Amaranth Leaves',
        category: 'vegetables',
        price: 20,
        unit: 'kg',
        image: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=300&q=80',
        description: 'Nutritious fresh amaranth leaves.'
    },
    {
        id: 108,
        name: 'Ash Gourd',
        category: 'vegetables',
        price: 25,
        unit: 'kg',
        image: 'https://images.unsplash.com/photo-1570586437263-ab629fccc818?auto=format&fit=crop&w=300&q=80',
        description: 'Ash gourd, widely used in traditional recipes.'
    },
    {
        id: 109,
        name: 'Baby Corn',
        category: 'vegetables',
        price: 75,
        unit: 'kg',
        // Swapped ID
        image: '/baby-corn.png',
        description: 'Crunchy baby corn for stir fries and salads.'
    },
    {
        id: 110,
        name: 'Capsicum',
        category: 'vegetables',
        price: 70,
        unit: 'kg',
        // Swapped ID
        image: '/capsicum.png',
        description: 'Fresh green bell peppers.'
    },
    {
        id: 111,
        name: 'Bitter Gourd',
        category: 'vegetables',
        price: 55,
        unit: 'kg',
        // Improved ID
        image: '/bitter-gourd.png',
        description: 'Healthy bitter gourd, good for diabetics.'
    },
    {
        id: 112,
        name: 'Bottle Gourd',
        category: 'vegetables',
        price: 45,
        unit: 'kg',
        image: '/bottle-gourd.png',
        description: 'Farm fresh bottle gourd.'
    },
    {
        id: 113,
        name: 'Cabbage',
        category: 'vegetables',
        price: 35,
        unit: 'kg',
        image: '/cabbage.png',
        description: 'Green crisp cabbage.'
    },
    {
        id: 114,
        name: 'Carrot',
        category: 'vegetables',
        price: 60,
        unit: 'kg',
        image: 'https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?auto=format&fit=crop&w=300&q=80',
        description: 'Orange carrots rich in Vitamin A.'
    },
    {
        id: 115,
        name: 'Cauliflower',
        category: 'vegetables',
        price: 45,
        unit: 'kg',
        image: 'https://images.unsplash.com/photo-1568584711075-3d021a7c3ca3?auto=format&fit=crop&w=300&q=80',
        description: 'Coarsely chopped fresh cauliflower.'
    },

    // Fruits
    {
        id: 201,
        name: 'Apple',
        category: 'fruits',
        price: 185,
        unit: 'kg',
        image: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=300&q=80',
        description: 'Premium red apples.'
    },
    {
        id: 202,
        name: 'Apple (Green)',
        category: 'fruits',
        price: 175,
        unit: 'kg',
        image: '/green-apple.png',
        description: 'Tart and crunchy green apples.'
    },
    {
        id: 203,
        name: 'Apricot',
        category: 'fruits',
        price: 220,
        unit: 'kg',
        // Swapped ID
        image: 'https://images.unsplash.com/photo-1502741338009-cac2772e18bc?auto=format&fit=crop&w=300&q=80',
        description: 'Sweet fresh apricots.'
    },
    {
        id: 204,
        name: 'Avocado',
        category: 'fruits',
        price: 270,
        unit: 'kg',
        image: 'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?auto=format&fit=crop&w=300&q=80',
        description: 'Creamy avocados, great for toast.'
    },
    {
        id: 205,
        name: 'Banana',
        category: 'fruits',
        price: 45,
        unit: 'kg',
        // Swapped ID
        image: 'https://images.unsplash.com/photo-1528825871115-3581a5387919?auto=format&fit=crop&w=300&q=80',
        description: 'Sweet yellow bananas.'
    },
    {
        id: 206,
        name: 'Mango',
        category: 'fruits',
        price: 180,
        unit: 'kg',
        image: 'https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=300&q=80',
        description: 'King of fruits, sweet mangoes.'
    },
    {
        id: 207,
        name: 'Guava',
        category: 'fruits',
        price: 120,
        unit: 'kg',
        image: '/guava.png',
        description: 'Fresh green guavas.'
    },
    {
        id: 208,
        name: 'Pears',
        category: 'fruits',
        price: 350,
        unit: 'kg',
        image: 'https://images.unsplash.com/photo-1615484477778-ca3b77940c25?auto=format&fit=crop&w=300&q=80',
        description: 'Crunchy and sweet pears.'
    },
    {
        id: 209,
        name: 'Orange',
        category: 'fruits',
        price: 160,
        unit: 'kg',
        image: '/orange.png',
        description: 'Juicy citrus oranges.'
    },
    {
        id: 210,
        name: 'Papaya',
        category: 'fruits',
        price: 40,
        unit: 'kg',
        image: '/papaya.png',
        description: 'Ripe papaya.'
    },
    {
        id: 211,
        name: 'Pomegranate',
        category: 'fruits',
        price: 210,
        unit: 'kg',
        image: '/pomegranate.png',
        description: 'Ruby red pomegranate seeds.'
    },
    {
        id: 212,
        name: 'Pineapple',
        category: 'fruits',
        price: 108,
        unit: 'kg',
        image: 'https://images.unsplash.com/photo-1550258987-190a2d41a8ba?auto=format&fit=crop&w=300&q=80',
        description: 'Sweet and tangy pineapple.'
    },
    {
        id: 213,
        name: 'Grapes',
        category: 'fruits',
        price: 100,
        unit: 'kg',
        image: '/grapes.png',
        description: 'Fresh green/black grapes.'
    },
    {
        id: 214,
        name: 'Melon',
        category: 'fruits',
        price: 60,
        unit: 'kg',
        image: '/melon.png',
        description: 'Sweet muskmelon.'
    },
    {
        id: 215,
        name: 'Lemon',
        category: 'fruits',
        price: 35,
        unit: 'kg',
        image: '/lemon.png',
        description: 'Zesty yellow lemons.'
    },
];
