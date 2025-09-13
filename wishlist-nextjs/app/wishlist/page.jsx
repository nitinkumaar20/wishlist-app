"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function WishlistPage() {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const tokenns = localStorage.getItem("tokenns");
    if (!tokenns) {
      router.push("/login"); // redirect if not logged in
      return;
    }

    const fetchWishlist = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/wishlist", {
          headers: { Authorization: `Bearer ${tokenns}` },
        });

        if (!res.ok) throw new Error("Failed to fetch wishlist");

        const data = await res.json();
        setWishlist(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchWishlist();
  }, [router]);

  if (loading) return <p className="p-6">Loading wishlist...</p>;

  if (wishlist.length === 0) {
    return (
      <div className="p-6 text-center">
        <h1 className="text-2xl font-bold">Your Wishlist</h1>
        <p className="mt-4">No products in wishlist yet ❤️</p>
        <p>
          <Link href="/" className="text-blue-500 font-semibold ">
            Browse Products
          </Link>
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className=" bg-gray-500 w-full  p-6 text-end ">
        <Link
          href="/"
          className="cursor-pointer bg-blue-400 px-3 py-1 rounded text-white mx-3"
        >
          {" "}
          Home
        </Link>
      </div>
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-4">Your Wishlist ❤️</h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {wishlist.map((item) => (
            <div key={item.id} className="p-4 border rounded shadow bg-white">
              <img
                src={item.productImage || "https://via.placeholder.com/150"}
                alt={item.productName}
                className="h-40 w-full object-cover mb-2 rounded"
              />
              <h2 className="text-lg font-semibold">{item.productName}</h2>
              <p className="text-gray-500">Product ID: {item.productId}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
