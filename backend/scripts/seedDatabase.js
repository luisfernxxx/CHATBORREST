import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Dish from '../models/Dish.js';

dotenv.config();

/**
 * Script para poblar la base de datos con platos de ejemplo
 */

const dishes = [
  // Entrantes
  {
    name: 'Ensalada César',
    description: 'Lechuga romana, pollo a la parrilla, crutones, parmesano y aderezo César',
    price: 8.50,
    category: 'entrante',
    image: 'https://images.unsplash.com/photo-1546793665-c74683f339c1?w=300',
    ingredients: ['lechuga', 'pollo', 'parmesano', 'crutones'],
    preparationTime: 10,
    allergens: ['lácteos', 'gluten'],
    available: true,
  },
  {
    name: 'Bruschetta Italiana',
    description: 'Pan tostado con tomate fresco, albahaca, ajo y aceite de oliva',
    price: 6.00,
    category: 'entrante',
    image: 'https://images.unsplash.com/photo-1572695157366-5e585ab2b69f?w=300',
    ingredients: ['pan', 'tomate', 'albahaca', 'ajo', 'aceite de oliva'],
    preparationTime: 8,
    allergens: ['gluten'],
    available: true,
  },
  {
    name: 'Alitas de Pollo BBQ',
    description: 'Alitas de pollo marinadas en salsa barbacoa casera',
    price: 9.00,
    category: 'entrante',
    image: 'https://images.unsplash.com/photo-1527477396000-e27163b481c2?w=300',
    ingredients: ['pollo', 'salsa bbq', 'especias'],
    preparationTime: 20,
    allergens: [],
    available: true,
  },

  // Platos Principales
  {
    name: 'Pizza Margherita',
    description: 'Salsa de tomate, mozzarella fresca y albahaca',
    price: 12.00,
    category: 'principal',
    image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=300',
    ingredients: ['masa', 'tomate', 'mozzarella', 'albahaca'],
    preparationTime: 15,
    allergens: ['lácteos', 'gluten'],
    available: true,
  },
  {
    name: 'Hamburguesa Gourmet',
    description: 'Carne Angus, queso cheddar, lechuga, tomate, cebolla caramelizada y salsa especial',
    price: 14.50,
    category: 'principal',
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=300',
    ingredients: ['carne de res', 'pan', 'queso', 'verduras'],
    preparationTime: 18,
    allergens: ['lácteos', 'gluten'],
    available: true,
  },
  {
    name: 'Pasta Carbonara',
    description: 'Espagueti con salsa carbonara, panceta y parmesano',
    price: 13.00,
    category: 'principal',
    image: 'https://images.unsplash.com/photo-1612874742237-6526221588e3?w=300',
    ingredients: ['pasta', 'huevo', 'panceta', 'parmesano'],
    preparationTime: 15,
    allergens: ['lácteos', 'gluten', 'huevo'],
    available: true,
  },
  {
    name: 'Salmón a la Parrilla',
    description: 'Filete de salmón con verduras al vapor y salsa de limón',
    price: 18.00,
    category: 'principal',
    image: 'https://images.unsplash.com/photo-1485921325833-c519f76c4927?w=300',
    ingredients: ['salmón', 'verduras', 'limón'],
    preparationTime: 25,
    allergens: ['pescado'],
    available: true,
  },
  {
    name: 'Tacos al Pastor',
    description: 'Tres tacos de cerdo marinado con piña, cilantro y cebolla',
    price: 11.00,
    category: 'principal',
    image: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=300',
    ingredients: ['cerdo', 'piña', 'tortilla', 'cilantro', 'cebolla'],
    preparationTime: 12,
    allergens: ['gluten'],
    available: true,
  },

  // Postres
  {
    name: 'Tiramisú',
    description: 'Postre italiano con café, mascarpone y cacao',
    price: 6.50,
    category: 'postre',
    image: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=300',
    ingredients: ['mascarpone', 'café', 'bizcochos', 'cacao'],
    preparationTime: 5,
    allergens: ['lácteos', 'huevo', 'gluten'],
    available: true,
  },
  {
    name: 'Cheesecake de Frutos Rojos',
    description: 'Tarta de queso con mermelada de frutos rojos',
    price: 7.00,
    category: 'postre',
    image: 'https://images.unsplash.com/photo-1533134486753-c833f0ed4866?w=300',
    ingredients: ['queso crema', 'frutos rojos', 'galleta'],
    preparationTime: 5,
    allergens: ['lácteos', 'gluten'],
    available: true,
  },
  {
    name: 'Brownie con Helado',
    description: 'Brownie de chocolate caliente con helado de vainilla',
    price: 6.00,
    category: 'postre',
    image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=300',
    ingredients: ['chocolate', 'helado', 'nueces'],
    preparationTime: 8,
    allergens: ['lácteos', 'gluten', 'frutos secos'],
    available: true,
  },

  // Bebidas
  {
    name: 'Coca-Cola',
    description: 'Refresco de cola 330ml',
    price: 2.50,
    category: 'bebida',
    image: 'https://images.unsplash.com/photo-1554866585-cd94860890b7?w=300',
    ingredients: ['agua carbonatada', 'azúcar'],
    preparationTime: 1,
    allergens: [],
    available: true,
  },
  {
    name: 'Limonada Natural',
    description: 'Limonada fresca hecha al momento',
    price: 3.50,
    category: 'bebida',
    image: 'https://images.unsplash.com/photo-1523677011781-c91d1bbe2f9d?w=300',
    ingredients: ['limón', 'agua', 'azúcar'],
    preparationTime: 3,
    allergens: [],
    available: true,
  },
  {
    name: 'Cerveza Artesanal',
    description: 'Cerveza IPA local 500ml',
    price: 5.00,
    category: 'bebida',
    image: 'https://images.unsplash.com/photo-1535958636474-b021ee887b13?w=300',
    ingredients: ['malta', 'lúpulo', 'agua'],
    preparationTime: 1,
    allergens: ['gluten'],
    available: true,
  },
];

const seedDatabase = async () => {
  try {
    // Conectar a MongoDB
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/restaurante';
    await mongoose.connect(mongoURI);
    
    console.log('✅ Conectado a MongoDB');

    // Eliminar platos existentes
    await Dish.deleteMany({});
    console.log('🗑️  Platos existentes eliminados');

    // Insertar nuevos platos
    const createdDishes = await Dish.insertMany(dishes);
    console.log(`✅ ${createdDishes.length} platos insertados exitosamente`);

    console.log('\n📋 Resumen:');
    const categories = {};
    createdDishes.forEach((dish) => {
      categories[dish.category] = (categories[dish.category] || 0) + 1;
    });
    
    Object.entries(categories).forEach(([category, count]) => {
      console.log(`   - ${category}: ${count} platos`);
    });

    process.exit(0);
  } catch (error) {
    console.error('❌ Error al poblar la base de datos:', error);
    process.exit(1);
  }
};

seedDatabase();
