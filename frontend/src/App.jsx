import { API_URL } from "./config";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Admin from "./pages/Admin";
import { useState, useEffect } from "react";
import axios from "axios";
import CartDrawer from "./components/CartDrawer";
import banner from "./assets/banner.png";
import TopBar from "./components/TopBar";
import Navbar from "./components/Navbar";
import { useCart } from "./context/CartContext";
import Checkout from "./components/Checkout";
import ProductCard from "./components/ProductCard";

// Known categories ke liye emoji
const CATEGORY_EMOJI = {
  fruit: "🍎",
  vegetable: "🥦",
  groceries: "🛒",
  homemade: "🏠",

  dairy: "🥛",
  meat: "🥩",
  bakery: "🍞",
  fish: "🐟",
  spices: "🌶️",
  gadgets: "🔌",
};

const getCategoryEmoji = (cat) => CATEGORY_EMOJI[cat?.toLowerCase()] || "📦";

// Display label
const getCategoryLabel = (cat) => {
  if (!cat) return "";
  const labels = {
    fruit: "Fruits",
    vegetable: "Vegetables",
    groceries: "Groceries",
    homemade: "Homemade Items (7 Days pre-order)",
  };
  return labels[cat] || cat.charAt(0).toUpperCase() + cat.slice(1);
};

function App() {
  const [products, setProducts] = useState([]);
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    axios.get(`${API_URL}/api/products`)
      .then(res => setProducts(res.data))
      .catch(err => console.log(err));
  }, []);

  //  Known order pehle, phir naye categories automatically
  const knownOrder = ["fruit", "vegetable", "groceries", "homemade"];

  const allCategories = [
    ...knownOrder.filter(cat => products.some(p => p.category === cat)),
    ...products
      .map(p => p.category)
      .filter((cat, idx, arr) =>
        !knownOrder.includes(cat) && arr.indexOf(cat) === idx
      )
  ];

  //  Search filter
  const filterBySearch = (productList) => {
    if (!searchQuery.trim()) return productList;
    const q = searchQuery.toLowerCase().trim();
    return productList.filter(p =>
      p.name?.toLowerCase().includes(q) ||
      p.category?.toLowerCase().includes(q)
    );
  };

  const noResults = searchQuery.trim() &&
    allCategories.every(cat =>
      filterBySearch(products.filter(p => p.category === cat)).length === 0
    );

  const { addToCart } = useCart();

  // Dynamic Section component
  const Section = ({ category }) => {
    const data = filterBySearch(products.filter(p => p.category === category));
    if (searchQuery.trim() && data.length === 0) return null;

    return (
      <div id={category} className="mt-6">
        <div className="flex justify-between items-center mb-3">
          <h2 className="text-lg font-bold">
            {getCategoryEmoji(category)} {getCategoryLabel(category)}
          </h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 pb-2">
          {data.length === 0 ? (
            <p className="text-sm text-gray-400">No items</p>
          ) : (
            data.map((item, i) => (
              <div key={i} className="w-full">
                <ProductCard product={item} addToCart={addToCart} />
              </div>
            ))
          )}
        </div>
      </div>
    );
  };

  return (
    <Router>
      <Routes>
        <Route path="/" element={
          <div className="bg-[#f3f5f4] font-sans">
            <TopBar />
            <Navbar
              setOpen={setOpen}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              categories={allCategories}
            />

            <div className="max-w-7xl mx-auto px-3 md:px-6 py-4 md:py-6">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6">
                <div className="md:col-span-9 space-y-4 md:space-y-6">

                {/* HERO */}
{!searchQuery && (
  <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
    <img
      src={banner}
      alt="BlendKart Banner"
      className="w-full h-auto object-contain rounded-2xl"
    />
  </div>
)}

                  {/* OFFER */}
                  {!searchQuery && (
                    <div className="bg-green-100 border border-green-200 p-3 md:p-4 rounded-xl flex items-center gap-3 shadow-sm">
                      <span className="bg-yellow-400 px-3 py-1 rounded text-white text-xs font-semibold">SPECIAL OFFER</span>
                      <p className="text-gray-700 text-xs md:text-sm">
                        Limited stock available — order now before it runs out!
                        <span className="text-green-700 font-semibold"> Fast delivery in Pakistan!</span>
                      </p>
                    </div>
                  )}

                  {/* SEARCH HEADER */}
                  {searchQuery && (
                    <div className="flex items-center justify-between bg-white rounded-xl px-4 py-3 shadow-sm">
                      <p className="text-sm text-gray-600">
                        Results for: <span className="font-semibold text-green-700">"{searchQuery}"</span>
                      </p>
                      <button onClick={() => setSearchQuery("")} className="text-xs text-gray-400 hover:text-red-500">
                        Clear ×
                      </button>
                    </div>
                  )}

                  {/* NO RESULTS */}
                  {noResults && (
                    <div className="text-center py-16">
                      <p className="text-4xl mb-3">🔍</p>
                      <p className="text-gray-500 text-sm">
                        No products found for <span className="font-semibold">"{searchQuery}"</span>
                      </p>
                      <button onClick={() => setSearchQuery("")} className="mt-3 text-green-600 text-sm underline">
                        Show all products
                      </button>
                    </div>
                  )}

                  {/*  DYNAMIC SECTIONS — API se jo bhi category aaye automatically section banta hai */}
                  {allCategories.map(cat => (
                    <Section key={cat} category={cat} />
                  ))}

                </div>
              </div>

              {/* INFO */}
              <div className="bg-white rounded-2xl shadow-sm p-4 md:p-6 mt-8">
                <div className="space-y-4 text-sm">
                  <div className="flex gap-2 items-start">
                    <div className="text-green-600 text-xl">🔄</div>
                    <div>
                      <h3 className="font-semibold">Return Policy</h3>
                      <p className="text-gray-600 text-xs">Not satisfied with quality? Return on the spot. We'll replace it or refund you.</p>
                    </div>
                  </div>
                  
                  <div className="flex gap-2 items-center">
                    <div className="text-green-600 text-xl">🎁</div>
                    <div>
                      <h3 className="font-semibold">Payment Method</h3>
                      <p className="text-green-600 font-bold text-base">Cash on Delivery / Online</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* FOOTER */}
              <div className="bg-slate-900 text-gray-300 mt-16 py-8">
                <div className="max-w-7xl mx-auto px-4 grid md:grid-cols-4 gap-6 text-sm">
                  <div>
                    <h3 className="font-bold text-base mb-1">BlendKart</h3>
                    <p className="text-gray-200">Portable USB Rechargeable Mini Blender</p>
                  </div>
                  <div>
                    <p>📍 Pakistan</p>
                    <p className="mt-1">📞 0314-3111118</p>
                    <p className="mt-1">📧 <a href="mailto:blendkart@gmail.com">blendkart@gmail.com</a></p>
                  </div>
                  <div>
              
                    <p className="mt-1">On time Delivery</p>
                  </div>
                </div>
                <div className="max-w-7xl mx-auto px-4 mt-6 border-t border-green-700 pt-4">
                  <p className="text-xs text-gray-300">© 2026 BlendKart — All rights reserved</p>
                </div>
              </div>

            </div>
            <CartDrawer open={open} setOpen={setOpen} />
          </div>
        } />

        <Route path="/admin" element={<Admin />} />
      </Routes>
    </Router>
  );
}

export default App;