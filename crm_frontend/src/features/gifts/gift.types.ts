// 🧠 Tiplar (ixtiyoriy, agar mavjud bo‘lmasa, hozircha simple qo‘ydik)
export interface Product {
  id: number;
  name_uz: string;
  name_ru?: string;
  name_en?: string;
  price: number;
  amount: number;
  description_uz?: string;
  description_ru?: string;
  description_en?: string;
  img?: string;
  branchId: number;
  productCategoryId: number;
  roles?: string[];
  createdAt?: string;
}

export interface ProductPurchasedProps {
  id: number;
  sellId: number;
  buyerName: string;
  buyerPhoto: string; // agar ba’zida null bo‘lishi mumkin bo‘lsa => string | null
  productName_uz: string;
  productName_ru: string | null;
  productName_en: string | null;
  productImage: string;
  price: number;
  status: "PADDING" | "DELIVERED" | "CANCELLED"; // statuslar enum sifatida
  buyDate: string; // ISO formatdagi sana
  deliveredDate: string; // bo‘sh bo‘lishi mumkin
}

export interface ProductPurchasedResponse {
  data: ProductPurchasedProps[];
  success: boolean;
}


export interface ProductDetailsResponse {
  data: Product;
  success?: string;
}

export interface ProductsResponse {
  data: Product[];
  success?: string;
}

export interface CreateProductRequest {
  name_uz: string;
  name_ru?: string;
  name_en?: string;
  price: number;
  amount: number;
  description_uz?: string;
  description_ru?: string;
  description_en?: string;
  branchId: number;
  productCategoryId: number;
  img?: File | null;
}

export interface ProductDetailsResponse2 {
  success: boolean;
  data: ProductDetails; // ❗️optional emas
}



export interface ProductDetails {
  id: number;
  name_uz: string;
  name_ru: string | null;
  name_en: string | null;
  description_uz: string;
  description_ru: string;
  description_en: string;
  amount: number;
  price: number;
  img: string;
  roles: ("CREATOR" | "ADMIN" | "TEACHER" | "STUDENT" | "SCHOOL_STUDENT")[];
  status: "ACTIVE" | "INACTIVE";
  ProductSell: ProductSell[];
  productBranch: ProductBranch[];
}

export interface ProductSell {
  // agar keyinchalik ma’lumotlar kelsa shu yerda to‘ldiriladi
}

export interface ProductBranch {
  branchId: number;
}


// Xaridor (buyer) haqida ma'lumot
export interface Buyer {
  id: number;
  fullname: string;
  email: string;
  phone: string;
  photo: string;
  gender?: string;
  birthdate?: string;
  otherDetails?: string | null;
}

// Xarid (purchase) haqida ma'lumot
export interface Purchase {
  id: number;
  productId: number;
  productName_uz: string;
  productName_en?: string | null;
  productName_ru?: string | null;
  price: number;
  status: "PADDING" | "DELIVERED" | "CANCELED" | string;
  createdAt: string;
}

// Backend API dan keladigan asosiy javob
export interface PurchasedProductResponse {
  success: boolean;
  result?: {
    data: {
      buyer: Buyer;
      purchases: Purchase[];
    };
  };
  data: {
    buyer: Buyer;
    purchases: Purchase[];
  };
}
