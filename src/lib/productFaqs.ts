/** Product FAQ copy, shared by the product page and the build-time page writer. */

function isCosmoFaqProduct(handle: string, title: string): boolean {
  if (handle === "lay-n-go-cosmo-20" || handle === "lay-n-go-cosmo-deluxe-22") return true;
  const h = handle.toLowerCase();
  const t = title.toLowerCase();
  const mentionsMini = h.includes("cosmo-mini") || (t.includes("cosmo") && t.includes("mini"));
  return mentionsMini && (h.includes("16") || t.includes("16"));
}

export const HOW_IT_WORKS_FAQ_ANSWER =
  "It's a patented drawstring organizer that opens flat so you can see and reach every item. When you're finished, one pull of the drawstring cinches it closed into a compact bag for travel or storage.";
export const RETURN_POLICY_FAQ_ANSWER =
  "Returns are accepted within 14 days of delivery. Items must be unused with original packaging. Email info@layngo.com with your order number for a Return Authorization before shipping items back.";
export const SHIPPING_FAQ_ANSWER =
  "Economy shipping is 5–8 business days and Standard is 3–4 business days after the order ships. We ship within the United States.";
const PATENT_FAQ_ANSWER =
  "Yes. The open-flat, cinch-closed drawstring design is protected by U.S. utility patents. See layngo.com/pages/lay-n-go-patents for details.";

export type ProductFaqItem = { question: string; answer: string };

function getGenericProductFaqItems(productTitle: string): ProductFaqItem[] {
  return [
    { question: `How does the ${productTitle} work?`, answer: HOW_IT_WORKS_FAQ_ANSWER },
    { question: `What is the return policy for the ${productTitle}?`, answer: RETURN_POLICY_FAQ_ANSWER },
    { question: "How long does shipping take?", answer: SHIPPING_FAQ_ANSWER },
    { question: "Is the Lay-n-Go design patented?", answer: PATENT_FAQ_ANSWER },
  ];
}

/** Append return/shipping/patent FAQs without duplicating product-specific questions. */
function mergeProductFaqItems(
  productItems: readonly ProductFaqItem[],
  productTitle: string,
): ProductFaqItem[] {
  const extras = getGenericProductFaqItems(productTitle);
  const merged = [...productItems];
  const seen = new Set(productItems.map((item) => item.question.toLowerCase()));

  for (const item of extras) {
    const key = item.question.toLowerCase();
    if (seen.has(key)) continue;
    if (key.includes("patent") && productItems.some((p) => p.question.toLowerCase().includes("patent"))) continue;
    if (key.startsWith("how does") && productItems.some((p) => p.question.toLowerCase().includes("how does"))) continue;
    merged.push(item);
    seen.add(key);
  }

  return merged;
}

type ProductFaqSectionConfig = {
  heading: string;
  ariaLabel: string;
  items: ProductFaqItem[];
  idPrefix: string;
};

export function resolveProductFaqSection(
  handle: string,
  productTitle: string,
): ProductFaqSectionConfig {
  const h = handle.toLowerCase();

  if (h === "lay-n-go-nailspa-18") {
    return {
      heading: "Nailspa FAQ",
      ariaLabel: "Nailspa FAQ",
      items: mergeProductFaqItems(NAILSPA_FAQ_ITEMS, productTitle),
      idPrefix: "nailspa-faq",
    };
  }
  if (isCosmoFaqProduct(handle, productTitle)) {
    return {
      heading: "Cosmo FAQ",
      ariaLabel: "Cosmo FAQ",
      items: mergeProductFaqItems(COSMO_FAQ_ITEMS, productTitle),
      idPrefix: "cosmo-faq",
    };
  }
  if (h === "lay-n-go-defender-mini-16") {
    return {
      heading: "Defender mini FAQ",
      ariaLabel: "Defender mini FAQ",
      items: mergeProductFaqItems(DEFENDER_MINI_FAQ_ITEMS, productTitle),
      idPrefix: "defender-mini-faq",
    };
  }
  if (h === "lay-n-go-tactical-bag-20") {
    return {
      heading: "Defender Tactical FAQ",
      ariaLabel: "Defender Tactical FAQ",
      items: mergeProductFaqItems(DEFENDER_TACTICAL_FAQ_ITEMS, productTitle),
      idPrefix: "defender-tactical-faq",
    };
  }
  if (h === "lay-n-go-travel-dog-bed-44") {
    return {
      heading: "DogBed FAQ",
      ariaLabel: "DogBed FAQ",
      items: mergeProductFaqItems(DOG_BED_44_FAQ_ITEMS, productTitle),
      idPrefix: "dog-bed-44-faq",
    };
  }
  if (h === "lay-n-go-traveler-20") {
    return {
      heading: "Traveler FAQ",
      ariaLabel: "Traveler FAQ",
      items: mergeProductFaqItems(TRAVELER_20_FAQ_ITEMS, productTitle),
      idPrefix: "traveler-20-faq",
    };
  }
  if (h === "lay-n-go-lite-18") {
    return {
      heading: "Lite FAQ",
      ariaLabel: "Lite FAQ",
      items: mergeProductFaqItems(LITE_18_FAQ_ITEMS, productTitle),
      idPrefix: "lite-18-faq",
    };
  }
  if (h === "lay-n-go-lifestyle-44") {
    return {
      heading: "Lifestyle FAQ",
      ariaLabel: "Lifestyle FAQ",
      items: mergeProductFaqItems(LIFESTYLE_44_FAQ_ITEMS, productTitle),
      idPrefix: "lifestyle-44-faq",
    };
  }
  if (h === "lay-n-go-large-60") {
    return {
      heading: "Large FAQ",
      ariaLabel: "Large FAQ",
      items: mergeProductFaqItems(LARGE_60_FAQ_ITEMS, productTitle),
      idPrefix: "large-60-faq",
    };
  }

  return {
    heading: "Frequently asked questions",
    ariaLabel: "Product FAQ",
    items: getGenericProductFaqItems(productTitle),
    idPrefix: "product-faq",
  };
}

const COSMO_FAQ_ITEMS = [
  {
    question: "What sizes does the Cosmo come in?",
    answer:
      'The Cosmo comes in three sizes - the Mini (16"), the original Cosmo (20"), and the Deluxe (22") - so there is a perfect fit for every routine.',
  },
  {
    question: "How does it work?",
    answer:
      "Open the bag flat to see and reach everything inside. When you're done, pull the drawstring cord to cinch it closed in seconds: no dumping, no rummaging, no mess.",
  },
  {
    question: "What can fit inside?",
    answer:
      "The Cosmo holds full-size makeup, brushes, skincare, and toiletries all at once - ideal for travelers, commuters, makeup artists, and anyone tired of digging through a messy pouch.",
  },
  {
    question: "Is it actually machine washable?",
    answer:
      "Yes: just toss it in the washing machine. It's also made from water-resistant fabric that wipes clean easily for quick cleanups between washes.",
  },
  {
    question: "Is it water resistant?",
    answer:
      "Yes, the Cosmo is made from durable water-resistant fabric that stands up to everyday spills, smudges, and makeup messes.",
  },
  {
    question: "Does it have any pockets?",
    answer:
      "Yes - there is a zippered interior pocket for storing smaller items, plus elastic brush loops to keep brushes secure and in place.",
  },
  {
    question: "Is it good for travel?",
    answer:
      "Absolutely. It lays flat on any surface so your toiletries never touch a hotel counter or gym sink, and it folds flat to fit into any bag, suitcase, or carry-on.",
  },
  {
    question: "Is it a good gift?",
    answer:
      "One of the best - it is practical, stylish, and a thoughtful choice for birthdays, holidays, or any occasion. It is the kind of gift people use every single day and never want to go back from.",
  },
  {
    question: "How is it different from a regular makeup bag?",
    answer:
      "A regular bag forces you to dig. The Cosmo lays completely flat so you can see and reach everything at once, then closes in one pull - no dumping, no rummaging, no mess.",
  },
] as const;

const NAILSPA_FAQ_ITEMS = [
  {
    question: "What is the NAILSPA?",
    answer:
      'The NAILSPA is an 18" lay-flat manicure mat and organizer: spread it on a counter for a clean workspace, then cinch the drawstring to pack polish, tools, and accessories in one portable bundle.',
  },
  {
    question: "How does it work?",
    answer:
      "Open the drawstring so the mat lies flat. Mesh pockets and elastic keep bottles and tools visible and upright while you work. When you are finished, pull the cord to gather everything closed: no more bottles rolling off the towel.",
  },
  {
    question: "What can fit inside?",
    answer:
      "Typical manicure kits: multiple polish bottles, files, buffers, clippers, small jars, and brushes. The 18\" size is sized for home vanities and travel bathrooms alike.",
  },
  {
    question: "Is it machine washable?",
    answer:
      "Yes: follow care instructions on the product label. Between washes, the water-resistant fabric wipes clean for polish smudges and spills.",
  },
  {
    question: "Is it good for travel?",
    answer:
      "Yes. It gives you a dedicated clean surface away from hotel counters, then cinches into a compact bundle that fits in a tote or suitcase.",
  },
  {
    question: "How is it different from a zippered pouch?",
    answer:
      "A zip pouch hides everything in a pile. The NAILSPA stays open and flat so you see every item at once, with pockets that keep polish from tipping: then closes in seconds when you are done.",
  },
] as const;

const DEFENDER_MINI_FAQ_ITEMS = [
  {
    question: "What is the Lay-n-Go DEFENDER mini?",
    answer:
      'The DEFENDER mini is a 16" patented mat-to-bag system that opens flat as a containment mat and cinches closed into a fully sealed bag in seconds: ideal for organizing personal essentials at home, at work, or on the go.',
  },
  {
    question: "How does it work?",
    answer:
      "The DEFENDER mini lays completely flat, forming a raised edge to keep all contents contained and visible. Once you're ready to move, simply pull the drawstring to cinch it closed into a secure, sealed bag.",
  },
  {
    question: "What can I store in it?",
    answer:
      "It's designed to hold personal mission essentials: tools, first aid items, snacks, batteries, lights, knives, and more.",
  },
  {
    question: "What pockets does it include?",
    answer:
      "The DEFENDER mini includes an external drawstring pocket with a Velcro® strip for attaching your own patch (patch not included).",
  },
  {
    question: "Is it washable?",
    answer:
      "Yes. The DEFENDER mini is made with washable, durable textiles built to withstand the demands of repeated use and deployment conditions.",
  },
  {
    question: "Does it come with a patch?",
    answer:
      "No. A Velcro® strip is included on the external pocket for attaching your own patch (patch not included).",
  },
  {
    question: "Is the design patented?",
    answer:
      "Yes. The DEFENDER is protected by five U.S. patents: #9,084,459 · #10,016,036 · #10,561,213 · #11,116,298 · #11,910,900.",
  },
  {
    question: "Who is this product designed for?",
    answer:
      "The DEFENDER mini was specifically designed for Warfighters and military personnel, though it is also well suited for first responders, outdoor enthusiasts, campers, and anyone who needs a fast, organized pack-and-go solution.",
  },
  {
    question: "How do I carry it when packed?",
    answer:
      "The DEFENDER mini includes a convenient carrying handle for easy transport once cinched closed.",
  },
  {
    question: "What size is the DEFENDER mini?",
    answer:
      'The DEFENDER mini measures 16" and is compact enough to pack alongside other deployment gear without taking up unnecessary space.',
  },
] as const;

const DEFENDER_TACTICAL_FAQ_ITEMS = [
  {
    question: "What is the Lay-n-Go DEFENDER Tactical?",
    answer:
      "The DEFENDER Tactical is a patented utility bag developed with input from active duty and retired service members. It opens flat as a containment mat and cinches closed into a fully sealed bag in seconds: built for anyone who needs fast, organized pack-and-go storage.",
  },
  {
    question: "How does it work?",
    answer:
      "The DEFENDER opens completely flat, forming a raised edge to keep all contents contained and visible. When it's time to move, simply pull the drawstring to cinch it closed into a fully sealed bag in seconds.",
  },
  {
    question: "What makes it different from the DEFENDER mini?",
    answer:
      "The DEFENDER Tactical is available in multiple configurations, textiles, and sizes and features two large mesh pockets and a zippered storage pocket for expanded organization options.",
  },
  {
    question: "What pockets does it include?",
    answer:
      "The DEFENDER Tactical includes two large interior mesh pockets for visible, easy-access storage, a zippered storage pocket for securing smaller items, and an external drawstring pocket with a Velcro® strip for attaching your own patch (patch not included).",
  },
  {
    question: "What can I store in it?",
    answer:
      "It's designed to hold personal mission essentials: tools, first aid supplies, food, batteries, lights, and more. The mesh pockets keep items visible at a glance while the zippered pocket secures valuables or smaller items.",
  },
  {
    question: "Is it washable?",
    answer:
      "Yes. The DEFENDER Tactical is made with washable, durable textiles built to handle the demands of deployment and repeated use.",
  },
  {
    question: "Does it come with a patch?",
    answer:
      "No. A Velcro® strip is included on the external pocket for attaching your own patch (patch not included).",
  },
  {
    question: "Is the design patented?",
    answer:
      "Yes. The DEFENDER is protected by four U.S. patents: #9,084,459 · #10,016,036 · #10,561,213 · #11,116,298.",
  },
  {
    question: "Who is this product designed for?",
    answer:
      "The DEFENDER Tactical was designed for Warfighters and military personnel, developed with direct input from active duty and retired service members. It is also a strong fit for first responders, law enforcement, outdoor enthusiasts, and anyone needing a fast, organized pack-and-go solution.",
  },
  {
    question: "How do I carry it when packed?",
    answer:
      "The DEFENDER Tactical includes a convenient carrying handle for easy transport once cinched closed.",
  },
] as const;

const DOG_BED_44_FAQ_ITEMS = [
  {
    question: "What is the Lay-n-Go DogBed?",
    answer:
      'The Lay-n-Go DogBed is a 44" quilted, fleece-lined mat that converts into a portable carrying bag in seconds. It functions as a traditional dog bed at home and doubles as a travel bag for everything your pet needs on the go.',
  },
  {
    question: "How does it convert into a bag?",
    answer:
      "The mat folds quickly and cinches closed using the cord lock and handle system, transforming into a sealed bag that can carry bowls, food, toys, treats, and more.",
  },
  {
    question: "What is the containment lip?",
    answer:
      "When laid flat, the DogBed forms a raised edge around the perimeter that keeps your pet's toys, bowls, and belongings contained in one place: perfect for keeping things organized at home or on the go.",
  },
  {
    question: "Is it comfortable for my dog?",
    answer:
      "Yes. The DogBed features soft, comfortable quilted padding with a fleece lining for added warmth and comfort, making it a cozy resting spot whether at home or traveling.",
  },
  {
    question: "Can it protect my furniture and car seats?",
    answer:
      "Yes. The mat is designed to protect car seats, sofas, and cushions from dirt, fur, and scratches, making it a practical barrier between your pet and your upholstery.",
  },
  {
    question: "Where can I use it?",
    answer:
      "The DogBed is designed to go anywhere your dog goes: at home, in the car, on vacation, at outdoor restaurants, or any pet-friendly destination.",
  },
  {
    question: "What fits in the zipper pocket?",
    answer:
      "The oversized zippered exterior pocket is large enough to fit a retractable leash, phone, keys, and other small essentials for easy access while on the move.",
  },
  {
    question: "What can the bag carry?",
    answer:
      "Once folded into a bag, it easily carries your dog's bowls, food, toys, treats, and everyday essentials all in one place.",
  },
  {
    question: "Is it machine washable?",
    answer:
      "Yes. The DogBed is fully machine washable, making cleanup easy after muddy adventures or everyday use.",
  },
  {
    question: "What is included with the DogBed?",
    answer:
      "The DogBed includes a wide carry strap for easy travel and storage, a cord lock, cord pocket, carrying handle, and an oversized zippered exterior pocket.",
  },
  {
    question: "What size is the DogBed?",
    answer:
      'The DogBed mat measures 44", making it large enough for most dog breeds to stretch out comfortably.',
  },
] as const;

const TRAVELER_20_FAQ_ITEMS = [
  {
    question: "What is the Lay-n-Go TRAVELER?",
    answer:
      'The Lay-n-Go TRAVELER is a patented 20" men\'s Dopp kit that opens completely flat into a contained work surface for toiletries and bath essentials, then cinches closed into a fully sealed, handled pack in seconds.',
  },
  {
    question: "How does it work?",
    answer:
      "Simply open the TRAVELER flat to spread out all your toiletries on a clean, dry, contained surface. When you're done, pull the drawstring to cinch everything closed and pack it away: no sorting, no digging, no mess.",
  },
  {
    question: "What is the containment lip?",
    answer:
      "When laid flat, the TRAVELER forms a raised edge around the perimeter that keeps all your items from rolling away or falling off the surface, whether you're at home, in a hotel, or at the gym.",
  },
  {
    question: "Will I have to dig through it to find things?",
    answer:
      "No. That's the whole point. Everything lays out flat and visible at once, eliminating the need to dig through a traditional toiletry bag to find what you need.",
  },
  {
    question: "Can I put my toothbrush directly on it?",
    answer:
      "Yes. The TRAVELER provides a clean, dry surface to place your toothbrush, razor, and other essentials: no more setting items on a hotel bathroom counter.",
  },
  {
    question: "What pockets does it include?",
    answer:
      "The TRAVELER includes an interior pocket for small items and a zippered storage pocket for securing essentials, along with a convenient carrying handle.",
  },
  {
    question: "Is it machine washable?",
    answer:
      "Yes. The TRAVELER is fully machine washable for easy cleaning after travel or everyday use.",
  },
  {
    question: "What size is it?",
    answer:
      'The TRAVELER measures 20" in diameter, providing ample space to lay out all your daily toiletries and bath basics.',
  },
  {
    question: "Where can I use it?",
    answer:
      "The TRAVELER is designed for use at home, in hotels, on the road, or at the gym: anywhere you need a clean, organized surface for your essentials.",
  },
  {
    question: "Is the design patented?",
    answer:
      "Yes. The TRAVELER is protected by four U.S. patents: #9,084,459 · #10,016,036 · #10,561,213 · #11,116,298.",
  },
] as const;

const LITE_18_FAQ_ITEMS = [
  {
    question: "What is the Lay-n-Go LITE?",
    answer:
      'The Lay-n-Go LITE is a patented 18" personal activity play mat that converts into a carry-all storage bag in seconds. It\'s designed for kids to play, clean up, store, and travel with their small toys: all in one product.',
  },
  {
    question: "How does it work?",
    answer:
      "Lay the mat flat for playtime, then simply pull the drawstring to cinch everything closed into a fully sealed bag for storage or travel. No dumping bins, no chasing pieces: cleanup takes seconds.",
  },
  {
    question: "What is the containment lip?",
    answer:
      "The LITE features a raised edge around the perimeter that keeps small toys, Lego® bricks, and other tiny pieces contained on the mat during play so nothing rolls away or gets lost.",
  },
  {
    question: "What size is it?",
    answer:
      'The LITE measures 18" in diameter, including the cord channel edge, making it the perfect personal-sized play space for one child.',
  },
  {
    question: "Is it good for Lego®?",
    answer:
      "Yes. The raised containment lip is ideal for keeping Lego® bricks and other small pieces corralled in one place during play, making cleanup fast and easy.",
  },
  {
    question: "Where can I use it?",
    answer:
      "The LITE is designed to go anywhere: on an airplane, in the car, at a restaurant, or at home. Its compact size makes it easy to bring along wherever your child goes.",
  },
  {
    question: "What does the 4-in-1 solution mean?",
    answer:
      "The LITE serves as an activity mat, cleanup tool, storage bag, and carry-all: four functions in one product, replacing the need for separate toy bins, bags, and mats.",
  },
  {
    question: "Is it machine washable?",
    answer:
      "Yes. The LITE is fully machine washable for easy cleaning after play.",
  },
  {
    question: "Does it have a handle?",
    answer:
      "Yes. The LITE includes a convenient carrying handle for easy transport once cinched closed.",
  },
  {
    question: "Is it reversible?",
    answer:
      "Yes. The LITE features a reversible play mat with two colors, giving kids options for their play surface.",
  },
  {
    question: "Are toys included?",
    answer:
      "No. Toys are not included with the Lay-n-Go LITE.",
  },
  {
    question: "Is the design patented?",
    answer:
      "Yes. The LITE is protected by four U.S. patents: #9,084,459 · #10,016,036 · #10,561,213 · #11,116,298.",
  },
] as const;

const LIFESTYLE_44_FAQ_ITEMS = [
  {
    question: "What is the Lay-n-Go LIFESTYLE?",
    answer:
      'The Lay-n-Go LIFESTYLE is a patented 44" high-quality backpack activity play mat designed for quick, effortless toy cleanup. Play for hours, then pull the drawstring to cinch it completely closed for storage and travel: no more dumping bins and baskets.',
  },
  {
    question: "How does it work?",
    answer:
      "Lay the mat flat for playtime with the patented raised lip keeping toys contained. When you're done, pull the drawstring and the machine-washable LIFESTYLE cinches completely closed into a sealed backpack you can carry, hang, or store.",
  },
  {
    question: "What is the containment lip?",
    answer:
      "The patented raised lip around the perimeter keeps toys on the mat during play so pieces stay contained for hours without rolling away or getting lost.",
  },
  {
    question: "What size is it?",
    answer:
      'The LIFESTYLE measures 44" in diameter, providing a spacious activity surface for extended play.',
  },
  {
    question: "What does the 4-in-1 solution mean?",
    answer:
      "The LIFESTYLE is a smart all-in-one solution: activity mat, cleanup tool, storage bag, and carry-all: four functions in one product.",
  },
  {
    question: "What pockets does it include?",
    answer:
      "The LIFESTYLE includes four mesh velcroed interior pockets for storing special pieces and smaller items.",
  },
  {
    question: "Does it have backpack straps?",
    answer:
      "Yes. Convenient backpack straps make it easy to carry once cinched closed, plus an extra handle between the straps for hanging or carrying.",
  },
  {
    question: "What is the inner liner?",
    answer:
      "The LIFESTYLE includes an additional inner rip-stop liner for added durability.",
  },
  {
    question: "Is it machine washable?",
    answer:
      "Yes. The LIFESTYLE is fully machine washable for easy cleaning after play.",
  },
  {
    question: "Are toys included?",
    answer:
      "No. Toys are not included with the Lay-n-Go LIFESTYLE.",
  },
  {
    question: "Is the design patented?",
    answer:
      "Yes. The LIFESTYLE is protected by four U.S. patents: #9,084,459 · #10,016,036 · #10,561,213 · #11,116,298.",
  },
] as const;

const LARGE_60_FAQ_ITEMS = [
  {
    question: "What is the Lay-n-Go LARGE?",
    answer:
      'The Lay-n-Go LARGE is a patented 60" activity play mat that converts into a fully cinched carry-all in seconds. It\'s designed for kids to play, clean up, store, and travel with their toys: all in one product.',
  },
  {
    question: "How does it work?",
    answer:
      "Lay the mat flat for playtime, then simply pull the drawstring to cinch all the toys closed into a fully sealed bag for storage or travel. No dumping bins, no chasing pieces: cleanup takes seconds.",
  },
  {
    question: "What is the containment lip?",
    answer:
      "The LARGE features a raised edge around the perimeter that keeps Lego® bricks, toys, and other small pieces contained on the mat during play so nothing rolls away or gets lost.",
  },
  {
    question: "What size is it?",
    answer:
      'The LARGE measures 60" in diameter, making it the biggest play surface in the Lay-n-Go lineup: ideal for large toy collections or multiple children playing together.',
  },
  {
    question: "Does it have pockets?",
    answer:
      "Yes. The LARGE includes four interior mesh pockets to store special pieces, figures, or accessories separately so they stay organized and easy to find.",
  },
  {
    question: "How do I carry it?",
    answer:
      "The LARGE includes a wide carry strap, cord lock, cord pocket, and handle making it easy to carry over the shoulder, hang on a hook, or store out of the way when not in use.",
  },
  {
    question: "Where can I use it?",
    answer:
      "The LARGE is designed for use at home, outdoors, at the beach, on vacation, or anywhere kids want to play. Its generous 60\" size gives kids plenty of room to spread out.",
  },
  {
    question: "What does the 4-in-1 solution mean?",
    answer:
      "The LARGE serves as an activity mat, cleanup tool, storage bag, and carry-all: four functions in one product, replacing the need for separate toy bins, bags, and mats.",
  },
  {
    question: "Is it good for Lego®?",
    answer:
      "Yes. The raised containment lip is ideal for keeping Lego® bricks and other small pieces corralled in one place during play, making cleanup fast and effortless.",
  },
  {
    question: "Is it machine washable?",
    answer:
      "Yes. The LARGE is fully machine washable for easy cleaning after play.",
  },
  {
    question: "Are toys included?",
    answer:
      "No. Toys are not included with the Lay-n-Go LARGE.",
  },
  {
    question: "Is the design patented?",
    answer:
      "Yes. The LARGE is protected by four U.S. patents: #9,084,459 · #10,016,036 · #10,561,213 · #11,116,298.",
  },
] as const;
