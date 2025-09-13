"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { jwtDecode } from "jwt-decode";
import Link from "next/link";

export default function Home() {
  const router = useRouter();
  const [products] = useState([
    { id: 1, name: "Phone", url: "https://images.unsplash.com/photo-1529653762956-b0a27278529c?q=80&w=871&auto=format&fit=crop" },
    { id: 2, name: "Laptop", url: "https://images.unsplash.com/photo-1484788984921-03950022c9ef?q=80&w=932&auto=format&fit=crop" },
    { id: 3, name: "Shoes", url: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=1470&auto=format&fit=crop" },
    { id: 4, name: "Watch", url: "https://images.unsplash.com/photo-1524805444758-089113d48a6d?q=80&w=388&auto=format&fit=crop" },
    { id: 5, name: "Headphones", url: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=870&auto=format&fit=crop" },
  ]);

  const [wishlist, setWishlist] = useState([]);
  const [token, setToken] = useState({});

  // ✅ Protect and load wishlist on mount
  useEffect(() => {
    const tokenns = localStorage.getItem("tokenns");

    if (!tokenns || tokenns === "null" || tokenns === undefined) {
      router.push("/login");
      return;
    }

    try {
      const decode = jwtDecode(tokenns);
      setToken(decode);

      // 👉 Fetch wishlist from backend for this user
      fetch("http://localhost:5000/api/wishlist", {
        headers: { Authorization: `Bearer ${tokenns}` },
      })
        .then((res) => res.json())
        .then((data) => {
          setWishlist(data); // store user's wishlist
        })
        .catch((err) => console.error("Error fetching wishlist:", err));
    } catch (err) {
      console.error("Invalid token:", err);
      router.push("/login");
    }
  }, [router]);

  // ✅ Toggle wishlist
  const toggleWishlist = async (product) => {
    const tokenns = localStorage.getItem("tokenns");
    if (!tokenns) {
      router.push("/login");
      return;
    }

    const existing = wishlist.find((w) => w.productId === product.id);

    if (existing) {
      // remove
      await fetch(`http://localhost:5000/api/wishlist/${existing.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${tokenns}` },
      });
      setWishlist(wishlist.filter((w) => w.productId !== product.id));
    } else {
      // add
      const res = await fetch("http://localhost:5000/api/wishlist", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${tokenns}`,
        },
        body: JSON.stringify({
          productId: product.id,
          productName: product.name,
        }),
      });
      const data = await res.json();
      setWishlist([...wishlist, data]);
    }
  };

  // ✅ Logout
  const handleLogout = () => {
    localStorage.removeItem("tokenns");
    setToken({});
    setWishlist([]); // clear wishlist
    router.push("/login");
  };

  return (
    <div className="grid grid-cols-1 gap-4">
      <div className="bg-gray-500 w-full p-6 text-end">
        <Link
          href="/wishlist"
          className="cursor-pointer bg-blue-400 px-3 py-1 rounded text-white mx-3"
        >
          Your Wishlist
        </Link>
        <button
          onClick={handleLogout}
          className="cursor-pointer bg-red-400 px-3 py-1 rounded text-white"
        >
          {token.name} -- Logout
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4 px-10">
        {products.map((p) => (
          <div
            key={p.id}
            className="p-4 border rounded flex justify-between items-center"
          >
            <span>{p.name}</span>
            <div>
              <img className="h-48 w-52" src={p.url} alt={p.name} />
            </div>
            <button
              onClick={() => toggleWishlist(p)}
              className="cursor-pointer text-2xl"
            >
              {wishlist.some((w) => w.productId === p.id) ? "💖" : "🤍"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
