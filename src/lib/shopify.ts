import { toast } from "sonner";
import { getAttributionAttributes } from "@/lib/attribution";
import { formatCheckoutUrl, SHOPIFY_STORE_PERMANENT_DOMAIN } from "@/lib/checkoutUrl";

const SHOPIFY_API_VERSION = '2026-10';
const SHOPIFY_STOREFRONT_URL = `https://${SHOPIFY_STORE_PERMANENT_DOMAIN}/api/${SHOPIFY_API_VERSION}/graphql.json`;
const SHOPIFY_STOREFRONT_TOKEN = '2c8a6550838731f6030da2127100d9c9';

export interface ShopifyProduct {
  node: {
    id: string;
    title: string;
    description: string;
    handle: string;
    priceRange: {
      minVariantPrice: {
        amount: string;
        currencyCode: string;
      };
    };
    images: {
      edges: Array<{
        node: {
          url: string;
          altText: string | null;
        };
      }>;
    };
    variants: {
      edges: Array<{
        node: {
          id: string;
          title: string;
          price: {
            amount: string;
            currencyCode: string;
          };
          availableForSale: boolean;
          sku?: string | null;
          barcode?: string | null;
          image: { url: string; altText: string | null } | null;
          selectedOptions: Array<{
            name: string;
            value: string;
          }>;
        };
      }>;
    };
    options: Array<{
      name: string;
      values: string[];
    }>;
    tags: string[];
    createdAt?: string;
  };
}

export async function storefrontApiRequest(query: string, variables: Record<string, unknown> = {}) {
  const response = await fetch(SHOPIFY_STOREFRONT_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Shopify-Storefront-Access-Token': SHOPIFY_STOREFRONT_TOKEN,
    },
    body: JSON.stringify({ query, variables }),
  });

  if (response.status === 402) {
    toast.error("Shopify: Payment required", {
      description: "Your store needs an active billing plan. Visit https://admin.shopify.com to upgrade.",
    });
    return;
  }

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  const data = await response.json();
  if (data.errors) {
    throw new Error(`Error calling Shopify: ${data.errors.map((e: { message: string }) => e.message).join(', ')}`);
  }
  return data;
}

const STOREFRONT_QUERY = `
  query GetProducts($first: Int!, $query: String) {
    products(first: $first, query: $query) {
      edges {
        node {
          id
          title
          description
          handle
          tags
          createdAt
          priceRange {
            minVariantPrice {
              amount
              currencyCode
            }
          }
          images(first: 5) {
            edges {
              node {
                url
                altText
              }
            }
          }
          variants(first: 100) {
            edges {
              node {
                id
                title
                price {
                  amount
                  currencyCode
                }
                availableForSale
                sku
                barcode
                image {
                  url
                  altText
                }
                selectedOptions {
                  name
                  value
                }
              }
            }
          }
          options {
            name
            values
          }
        }
      }
    }
  }
`;

const PRODUCT_BY_HANDLE_QUERY = `
  query GetProductByHandle($handle: String!) {
    productByHandle(handle: $handle) {
      id
      title
      description
      handle
      tags
      createdAt
      priceRange {
        minVariantPrice {
          amount
          currencyCode
        }
      }
      images(first: 10) {
        edges {
          node {
            url
            altText
          }
        }
      }
      variants(first: 100) {
        edges {
          node {
            id
            title
            price {
              amount
              currencyCode
            }
            availableForSale
            sku
            barcode
            image {
              url
              altText
            }
            selectedOptions {
              name
              value
            }
          }
        }
      }
      options {
        name
        values
      }
    }
  }
`;

export async function fetchProducts(first = 20, query?: string): Promise<ShopifyProduct[]> {
  const data = await storefrontApiRequest(STOREFRONT_QUERY, { first, query });
  return data?.data?.products?.edges || [];
}

export async function fetchRelatedProducts(excludeHandle: string, first = 12): Promise<ShopifyProduct[]> {
  const edges = await fetchProducts(first + 6);
  return edges.filter((e) => e.node.handle !== excludeHandle).slice(0, first);
}

export async function fetchProductByHandle(handle: string): Promise<ShopifyProduct['node'] | null> {
  const data = await storefrontApiRequest(PRODUCT_BY_HANDLE_QUERY, { handle });
  return data?.data?.productByHandle || null;
}

const PRODUCT_LIST_FIELDS = `
  id
  title
  description
  handle
  tags
  createdAt
  priceRange {
    minVariantPrice {
      amount
      currencyCode
    }
  }
  images(first: 5) {
    edges {
      node {
        url
        altText
      }
    }
  }
  variants(first: 100) {
    edges {
      node {
        id
        title
        price {
          amount
          currencyCode
        }
        availableForSale
        sku
        barcode
        image {
          url
          altText
        }
        selectedOptions {
          name
          value
        }
      }
    }
  }
  options {
    name
    values
  }
`;

const COLLECTIONS_LIST_QUERY = `
  query CollectionsList($first: Int!) {
    collections(first: $first) {
      edges {
        node {
          id
          title
          handle
          description
          image {
            url
            altText
          }
        }
      }
    }
  }
`;

const COLLECTION_BY_HANDLE_QUERY = `
  query CollectionByHandle($handle: String!, $first: Int!) {
    collection(handle: $handle) {
      id
      title
      handle
      description
      image {
        url
        altText
      }
      products(first: $first) {
        edges {
          node {
            ${PRODUCT_LIST_FIELDS}
          }
        }
      }
    }
  }
`;

export interface ShopifyCollectionSummary {
  id: string;
  title: string;
  handle: string;
  description: string;
  image: { url: string; altText: string | null } | null;
}

export interface ShopifyCollectionDetail extends ShopifyCollectionSummary {
  products: ShopifyProduct[];
}

export async function fetchCollections(first = 50): Promise<ShopifyCollectionSummary[]> {
  const data = await storefrontApiRequest(COLLECTIONS_LIST_QUERY, { first });
  const edges = data?.data?.collections?.edges || [];
  return edges.map((e: { node: ShopifyCollectionSummary }) => e.node);
}

export async function fetchCollectionByHandle(
  handle: string,
  productFirst = 48,
): Promise<ShopifyCollectionDetail | null> {
  const data = await storefrontApiRequest(COLLECTION_BY_HANDLE_QUERY, { handle, first: productFirst });
  const col = data?.data?.collection;
  if (!col) return null;
  const products: ShopifyProduct[] = (col.products?.edges || []).map((e: { node: ShopifyProduct['node'] }) => ({
    node: e.node,
  }));
  return {
    id: col.id,
    title: col.title,
    handle: col.handle,
    description: col.description || '',
    image: col.image || null,
    products,
  };
}

// Cart mutations
const CART_QUERY = `
  query cart($id: ID!) {
    cart(id: $id) { id totalQuantity checkoutUrl }
  }
`;

const CART_CREATE_MUTATION = `
  mutation cartCreate($input: CartInput!) {
    cartCreate(input: $input) {
      cart {
        id
        checkoutUrl
        lines(first: 100) { edges { node { id merchandise { ... on ProductVariant { id } } } } }
      }
      userErrors { field message }
    }
  }
`;

const CART_LINES_ADD_MUTATION = `
  mutation cartLinesAdd($cartId: ID!, $lines: [CartLineInput!]!) {
    cartLinesAdd(cartId: $cartId, lines: $lines) {
      cart {
        id
        lines(first: 100) { edges { node { id merchandise { ... on ProductVariant { id } } } } }
      }
      userErrors { field message }
    }
  }
`;

const CART_LINES_UPDATE_MUTATION = `
  mutation cartLinesUpdate($cartId: ID!, $lines: [CartLineUpdateInput!]!) {
    cartLinesUpdate(cartId: $cartId, lines: $lines) {
      cart { id }
      userErrors { field message }
    }
  }
`;

const CART_LINES_REMOVE_MUTATION = `
  mutation cartLinesRemove($cartId: ID!, $lineIds: [ID!]!) {
    cartLinesRemove(cartId: $cartId, lineIds: $lineIds) {
      cart { id }
      userErrors { field message }
    }
  }
`;

function formatCheckoutUrlForCart(checkoutUrl: string): string {
  return formatCheckoutUrl(checkoutUrl) ?? checkoutUrl;
}

function isCartNotFoundError(userErrors: Array<{ field: string[] | null; message: string }>): boolean {
  return userErrors.some(e => e.message.toLowerCase().includes('cart not found') || e.message.toLowerCase().includes('does not exist'));
}

export interface CartItem {
  lineId: string | null;
  product: ShopifyProduct;
  variantId: string;
  variantTitle: string;
  price: { amount: string; currencyCode: string };
  quantity: number;
  selectedOptions: Array<{ name: string; value: string }>;
}

export async function createShopifyCart(item: CartItem): Promise<{ cartId: string; checkoutUrl: string; lineId: string } | null> {
  const data = await storefrontApiRequest(CART_CREATE_MUTATION, {
    input: { lines: [{ quantity: item.quantity, merchandiseId: item.variantId }] },
  });
  if (data?.data?.cartCreate?.userErrors?.length > 0) return null;
  const cart = data?.data?.cartCreate?.cart;
  if (!cart?.checkoutUrl) return null;
  const lineId = cart.lines.edges[0]?.node?.id;
  if (!lineId) return null;
  return { cartId: cart.id, checkoutUrl: formatCheckoutUrlForCart(cart.checkoutUrl), lineId };
}

export async function addLineToShopifyCart(cartId: string, item: CartItem): Promise<{ success: boolean; lineId?: string; cartNotFound?: boolean }> {
  const data = await storefrontApiRequest(CART_LINES_ADD_MUTATION, {
    cartId,
    lines: [{ quantity: item.quantity, merchandiseId: item.variantId }],
  });
  const userErrors = data?.data?.cartLinesAdd?.userErrors || [];
  if (isCartNotFoundError(userErrors)) return { success: false, cartNotFound: true };
  if (userErrors.length > 0) return { success: false };
  const lines = data?.data?.cartLinesAdd?.cart?.lines?.edges || [];
  const newLine = lines.find((l: { node: { id: string; merchandise: { id: string } } }) => l.node.merchandise.id === item.variantId);
  return { success: true, lineId: newLine?.node?.id };
}

export async function updateShopifyCartLine(cartId: string, lineId: string, quantity: number): Promise<{ success: boolean; cartNotFound?: boolean }> {
  const data = await storefrontApiRequest(CART_LINES_UPDATE_MUTATION, { cartId, lines: [{ id: lineId, quantity }] });
  const userErrors = data?.data?.cartLinesUpdate?.userErrors || [];
  if (isCartNotFoundError(userErrors)) return { success: false, cartNotFound: true };
  if (userErrors.length > 0) return { success: false };
  return { success: true };
}

export async function removeLineFromShopifyCart(cartId: string, lineId: string): Promise<{ success: boolean; cartNotFound?: boolean }> {
  const data = await storefrontApiRequest(CART_LINES_REMOVE_MUTATION, { cartId, lineIds: [lineId] });
  const userErrors = data?.data?.cartLinesRemove?.userErrors || [];
  if (isCartNotFoundError(userErrors)) return { success: false, cartNotFound: true };
  if (userErrors.length > 0) return { success: false };
  return { success: true };
}

const CART_DISCOUNT_CODES_UPDATE_MUTATION = `
  mutation cartDiscountCodesUpdate($cartId: ID!, $discountCodes: [String!]!) {
    cartDiscountCodesUpdate(cartId: $cartId, discountCodes: $discountCodes) {
      cart { id discountCodes { code applicable } }
      userErrors { field message }
    }
  }
`;

/** Replace the cart's discount codes. Returns whether `codes[0]` was accepted as applicable. */
export async function updateCartDiscountCodes(
  cartId: string,
  codes: string[],
): Promise<{ success: boolean; applicable: boolean }> {
  const data = await storefrontApiRequest(CART_DISCOUNT_CODES_UPDATE_MUTATION, { cartId, discountCodes: codes });
  const payload = data?.data?.cartDiscountCodesUpdate;
  if (!payload || payload.userErrors?.length > 0) return { success: false, applicable: false };
  const applied: Array<{ code: string; applicable: boolean }> = payload.cart?.discountCodes ?? [];
  const target = codes[0]?.toUpperCase();
  const applicable = target ? applied.some((c) => c.code.toUpperCase() === target && c.applicable) : false;
  return { success: true, applicable };
}

export { CART_QUERY };

const CART_GIFT_MESSAGE_MUTATION = `
  mutation cartGiftMessage($cartId: ID!, $note: String!, $attributes: [AttributeInput!]!) {
    cartNoteUpdate(cartId: $cartId, note: $note) {
      cart { id }
      userErrors { field message }
    }
    cartAttributesUpdate(cartId: $cartId, attributes: $attributes) {
      cart { id }
      userErrors { field message }
    }
  }
`;

/**
 * Saves (or clears, when `message` is empty) the buyer's gift message on the Shopify cart.
 * Written to both the order note and an order attribute so it shows on the order in Shopify admin.
 */
const CART_ATTRIBUTES_UPDATE_MUTATION = `
  mutation cartAttributesUpdate($cartId: ID!, $attributes: [AttributeInput!]!) {
    cartAttributesUpdate(cartId: $cartId, attributes: $attributes) {
      cart { id }
      userErrors { field message }
    }
  }
`;

/** Gift attributes for the cart (cartAttributesUpdate replaces all attributes, so callers merge). */
export function giftAttributes(message: string): Array<{ key: string; value: string }> {
  const trimmed = message.trim();
  return trimmed
    ? [
        { key: 'Gift order', value: 'Yes' },
        { key: 'Gift message', value: trimmed },
      ]
    : [];
}

/** Replace the cart's attributes (gift + attribution) via Storefront API. */
export async function updateCartAttributes(
  cartId: string,
  attributes: Array<{ key: string; value: string }>,
): Promise<{ success: boolean }> {
  try {
    const data = await storefrontApiRequest(CART_ATTRIBUTES_UPDATE_MUTATION, { cartId, attributes });
    const userErrors = data?.data?.cartAttributesUpdate?.userErrors || [];
    return { success: !!data && userErrors.length === 0 };
  } catch {
    return { success: false };
  }
}

export async function updateCartGiftMessage(
  cartId: string,
  message: string,
): Promise<{ success: boolean; cartNotFound?: boolean }> {
  const trimmed = message.trim();
  const data = await storefrontApiRequest(CART_GIFT_MESSAGE_MUTATION, {
    cartId,
    note: trimmed ? `GIFT MESSAGE: ${trimmed}` : '',
    attributes: [...giftAttributes(trimmed), ...getAttributionAttributes()],
  });
  const userErrors = [
    ...(data?.data?.cartNoteUpdate?.userErrors || []),
    ...(data?.data?.cartAttributesUpdate?.userErrors || []),
  ];
  if (isCartNotFoundError(userErrors)) return { success: false, cartNotFound: true };
  return { success: userErrors.length === 0 && !!data };
}
