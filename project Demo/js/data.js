/* ==========================================================================
   Chamunda Sweets — Sample Product & Order Data (localStorage Backed)
   Beginner-friendly local datastore so customers and admins can test full CRUD.
   ========================================================================== */

(function () {
  const PRODUCTS_KEY = "chamunda_products";
  const ORDERS_KEY = "chamunda_orders";

  const DEFAULT_PRODUCTS = [
    {
      id: "motichoor-laddu",
      name: "Shahi Motichoor Laddu",
      category: "Laddu",
      price: 420,
      weight: "500g",
      image: "assets/images/motichoor-laddu.jpg",
      description:
        "Melt-in-the-mouth golden boondi pearls slow-simmered in saffron-cardamom syrup and pure desi ghee, finished with toasted melon seeds and pistachios.",
      ingredients: "Gram flour boondi, pure cow ghee, saffron, green cardamom, pistachios, melon seeds.",
      shelfLife: "7 days at room temperature",
      isPopular: true,
      isBestSeller: true,
    },
    {
      id: "besan-laddu",
      name: "Desi Ghee Besan Laddu",
      category: "Laddu",
      price: 390,
      weight: "500g",
      image: "assets/images/besan-laddu.svg",
      description:
        "Coarse chickpea flour slow-roasted in heavy brass kadhais with pure ghee until nutty and aromatic, studded with crunchy roasted almonds.",
      ingredients: "Coarse besan, pure desi ghee, unrefined bura sugar, almonds, nutmeg, cardamom.",
      shelfLife: "15 days in airtight container",
      isPopular: true,
      isBestSeller: false,
    },
    {
      id: "kesar-pedha",
      name: "Royal Kesar Pedha",
      category: "Pedha",
      price: 460,
      weight: "500g",
      image: "assets/images/kesar-pedha.jpg",
      description:
        "Velvety milk fudge crafted from fresh house-reduced mawa infused with Kashmiri Pampore saffron strands and hand-stamped with heritage motifs.",
      ingredients: "Fresh cow milk khoya, Kashmiri saffron, sugar, green cardamom, pistachio slivers.",
      shelfLife: "7 days refrigerated",
      isPopular: true,
      isBestSeller: true,
    },
    {
      id: "mathura-pedha",
      name: "Traditional Mathura Pedha",
      category: "Pedha",
      price: 410,
      weight: "500g",
      image: "assets/images/mathura-pedha.svg",
      description:
        "Deeply caramelized, rich slow-cooked mawa pedhas coated lightly in fragrant cardamom-infused bura sugar for authentic temple-town flavor.",
      ingredients: "Slow-roasted mawa, desi ghee, bura sugar, cardamom, nutmeg.",
      shelfLife: "10 days at cool temperature",
      isPopular: false,
      isBestSeller: false,
    },
    {
      id: "kaju-katli",
      name: "Classic Kaju Katli",
      category: "Barfi",
      price: 620,
      weight: "500g",
      image: "assets/images/kaju-katli.jpg",
      description:
        "Silky-smooth diamond slices made from stone-ground Goa cashews and delicate sugar syrup, finished with pure edible silver leaf and saffron.",
      ingredients: "Whole W180 cashews, pure cane sugar, rose water, edible chandi varq, saffron.",
      shelfLife: "15 days in airtight box",
      isPopular: true,
      isBestSeller: true,
    },
    {
      id: "pista-barfi",
      name: "Royal Pista Barfi",
      category: "Barfi",
      price: 580,
      weight: "500g",
      image: "assets/images/pista-barfi.jpg",
      description:
        "Rich emerald-green pistachio fudge layered over delicate cashew base, crowned with crushed Iranian pistachios and dried Damask rose petals.",
      ingredients: "Roasted pistachios, cashews, milk solids, cardamom, dried rose petals.",
      shelfLife: "12 days refrigerated",
      isPopular: false,
      isBestSeller: true,
    },
    {
      id: "gulab-jamun",
      name: "Warm Gulab Jamun",
      category: "Traditional Sweets",
      price: 340,
      weight: "500g",
      image: "assets/images/gulab-jamun.jpg",
      description:
        "Soft golden-brown khoya dumplings fried gently in desi ghee and steeped in warm cardamom-rose sugar syrup with pistachio garnish.",
      ingredients: "Fresh khoya, chenna, pure ghee, saffron, rose water, green cardamom.",
      shelfLife: "5 days refrigerated",
      isPopular: true,
      isBestSeller: true,
    },
    {
      id: "kesar-rasmalai",
      name: "Saffron Kesar Rasmalai",
      category: "Traditional Sweets",
      price: 440,
      weight: "500g",
      image: "assets/images/rasmalai.svg",
      description:
        "Cloud-soft handmade chenna patties soaked in chilled, thick saffron-cardamom rabri garnished with slivered almonds and pistachios.",
      ingredients: "Fresh cow milk chenna, thickened saffron milk, almonds, pistachios, cardamom.",
      shelfLife: "3 days chilled",
      isPopular: false,
      isBestSeller: false,
    },
    {
      id: "kesar-jalebi",
      name: "Crispy Kesar Jalebi",
      category: "Special Sweets",
      price: 360,
      weight: "500g",
      image: "assets/images/kesar-jalebi.svg",
      description:
        "Golden, crackling spirals fried in pure ghee and dipped immediately into aromatic saffron syrup for an irresistible crunch and syrupy bite.",
      ingredients: "Fermented flour batter, pure cow ghee, saffron strands, cardamom, pistachios.",
      shelfLife: "3 days at room temperature",
      isPopular: true,
      isBestSeller: false,
    },
    {
      id: "royal-mithai-box",
      name: "Chamunda Royal Mithai Box",
      category: "Special Sweets",
      price: 950,
      weight: "1kg",
      image: "assets/images/hero-sweets.jpg",
      description:
        "Our signature festive assortment featuring Kaju Katli, Shahi Motichoor Laddu, Royal Kesar Pedha, and Pista Barfi in an heirloom gift box.",
      ingredients: "Assorted cashews, pistachios, saffron, pure cow ghee, fresh khoya, cardamom.",
      shelfLife: "10 days in cool dry place",
      isPopular: false,
      isBestSeller: true,
    },
  ];

  const DEFAULT_ORDERS = [
    {
      orderId: "CS-1041",
      customerName: "Sanket Mahajan",
      mobile: "9823456789",
      email: "sanket.mahajan@example.com",
      address: "Malkapur Road, Near Bus Stand, Bodwad - 425310, Dist: Jalgaon, Maharashtra",
      items: [
        { id: "kaju-katli", name: "Classic Kaju Katli", price: 620, quantity: 2 },
        { id: "motichoor-laddu", name: "Shahi Motichoor Laddu", price: 420, quantity: 1 },
      ],
      subtotal: 1660,
      deliveryFee: 0,
      total: 1660,
      status: "Preparing",
      paymentMode: "Pay on Delivery (Cash / UPI at Doorstep)",
      createdAt: "2026-12-18 11:30 AM",
    },
    {
      orderId: "CS-1042",
      customerName: "Vaishali Chaudhari",
      mobile: "9765432109",
      email: "vaishali.chaudhari@example.com",
      address: "24 Ganesh Colony, Navi Peth, Jalgaon - 425001, Maharashtra",
      items: [
        { id: "royal-mithai-box", name: "Chamunda Royal Mithai Box", price: 950, quantity: 1 },
      ],
      subtotal: 950,
      deliveryFee: 60,
      total: 1010,
      status: "Delivered",
      paymentMode: "Pay on Delivery (Cash / UPI at Doorstep)",
      createdAt: "2026-12-17 05:45 PM",
    },
  ];

  /**
   * Ensures products exist in localStorage and returns them.
   */
  window.getProducts = function () {
    try {
      const saved = localStorage.getItem(PRODUCTS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
      localStorage.setItem(PRODUCTS_KEY, JSON.stringify(DEFAULT_PRODUCTS));
      return [...DEFAULT_PRODUCTS];
    } catch (error) {
      console.error("Failed to read products:", error);
      return [...DEFAULT_PRODUCTS];
    }
  };

  /**
   * Saves updated products list to localStorage.
   */
  window.saveProducts = function (products) {
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
  };

  /**
   * Resets sample products to default catalog (helpful in Admin).
   */
  window.resetDefaultProducts = function () {
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(DEFAULT_PRODUCTS));
    return [...DEFAULT_PRODUCTS];
  };

  /**
   * Ensures orders exist in localStorage and returns them.
   */
  window.getOrders = function () {
    try {
      const saved = localStorage.getItem(ORDERS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
      localStorage.setItem(ORDERS_KEY, JSON.stringify(DEFAULT_ORDERS));
      return [...DEFAULT_ORDERS];
    } catch (error) {
      console.error("Failed to read orders:", error);
      return [...DEFAULT_ORDERS];
    }
  };

  /**
   * Saves orders list to localStorage.
   */
  window.saveOrders = function (orders) {
    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
  };
})();
