export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      audit_logs: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          details: NonNullable<Json>
          entity_id: string | null
          entity_type: string
          id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          details?: NonNullable<Json>
          entity_id?: string | null
          entity_type: string
          id?: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          details?: NonNullable<Json>
          entity_id?: string | null
          entity_type?: string
          id?: string
        }
        Relationships: []
      }
      categories: {
        Row: {
          created_at: string
          icon: string | null
          id: string
          is_active: boolean
          name: string
          parent_id: string | null
          slug: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          icon?: string | null
          id?: string
          is_active?: boolean
          name: string
          parent_id?: string | null
          slug: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          icon?: string | null
          id?: string
          is_active?: boolean
          name?: string
          parent_id?: string | null
          slug?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "categories_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      districts: {
        Row: {
          id: string
          is_active: boolean
          name: string
          province: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          id?: string
          is_active?: boolean
          name: string
          province: string
          sort_order?: number
        }
        Update: {
          id?: string
          is_active?: boolean
          name?: string
          province?: string
          sort_order?: number
        }
        Relationships: []
      }
      order_items: {
        Row: {
          condition: Database["public"]["Enums"]["product_condition"]
          id: string
          line_total_rwf: number
          order_id: string
          product_id: string | null
          product_name: string
          quantity: number
          shop_id: string | null
          shop_name: string | null
          unit_price_rwf: number
        }
        ComputedFields: never
        Insert: {
          condition: Database["public"]["Enums"]["product_condition"]
          id?: string
          line_total_rwf: number
          order_id: string
          product_id?: string | null
          product_name: string
          quantity: number
          shop_id?: string | null
          shop_name?: string | null
          unit_price_rwf: number
        }
        Update: {
          condition?: Database["public"]["Enums"]["product_condition"]
          id?: string
          line_total_rwf?: number
          order_id?: string
          product_id?: string | null
          product_name?: string
          quantity?: number
          shop_id?: string | null
          shop_name?: string | null
          unit_price_rwf?: number
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          admin_notes: string | null
          created_at: string
          customer_name: string
          customer_phone: string
          delivery_fee_rwf: number
          district: string
          id: string
          idempotency_key: string
          instructions: string | null
          latitude: number | null
          longitude: number | null
          order_number: string
          sector: string
          status: Database["public"]["Enums"]["order_status"]
          street: string
          subtotal_rwf: number
          total_rwf: number
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          created_at?: string
          customer_name: string
          customer_phone: string
          delivery_fee_rwf?: number
          district: string
          id?: string
          idempotency_key: string
          instructions?: string | null
          latitude?: number | null
          longitude?: number | null
          order_number: string
          sector: string
          status?: Database["public"]["Enums"]["order_status"]
          street: string
          subtotal_rwf: number
          total_rwf: number
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          admin_notes?: string | null
          created_at?: string
          customer_name?: string
          customer_phone?: string
          delivery_fee_rwf?: number
          district?: string
          id?: string
          idempotency_key?: string
          instructions?: string | null
          latitude?: number | null
          longitude?: number | null
          order_number?: string
          sector?: string
          status?: Database["public"]["Enums"]["order_status"]
          street?: string
          subtotal_rwf?: number
          total_rwf?: number
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      platform_settings: {
        Row: {
          key: string
          updated_at: string
          updated_by: string | null
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          updated_by?: string | null
          value: NonNullable<Json>
        }
        Update: {
          key?: string
          updated_at?: string
          updated_by?: string | null
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      product_images: {
        Row: {
          cloudinary_public_id: string | null
          created_at: string
          id: string
          product_id: string
          sort_order: number
          storage_path: string | null
          url: string
        }
        ComputedFields: never
        Insert: {
          cloudinary_public_id?: string | null
          created_at?: string
          id?: string
          product_id: string
          sort_order?: number
          storage_path?: string | null
          url: string
        }
        Update: {
          cloudinary_public_id?: string | null
          created_at?: string
          id?: string
          product_id?: string
          sort_order?: number
          storage_path?: string | null
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_images_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          brand: string | null
          category_id: string | null
          compare_at_price_rwf: number | null
          condition: Database["public"]["Enums"]["product_condition"]
          created_at: string
          description: string | null
          id: string
          is_affiliate_enabled: boolean
          is_featured: boolean
          model: string | null
          name: string
          price_rwf: number
          rejection_reason: string | null
          shop_id: string
          slug: string
          specs: NonNullable<Json>
          status: Database["public"]["Enums"]["product_status"]
          stock: number
          updated_at: string
          view_count: number
          warranty: string | null
        }
        ComputedFields: never
        Insert: {
          brand?: string | null
          category_id?: string | null
          compare_at_price_rwf?: number | null
          condition: Database["public"]["Enums"]["product_condition"]
          created_at?: string
          description?: string | null
          id?: string
          is_affiliate_enabled?: boolean
          is_featured?: boolean
          model?: string | null
          name: string
          price_rwf: number
          rejection_reason?: string | null
          shop_id: string
          slug: string
          specs?: NonNullable<Json>
          status?: Database["public"]["Enums"]["product_status"]
          stock?: number
          updated_at?: string
          view_count?: number
          warranty?: string | null
        }
        Update: {
          brand?: string | null
          category_id?: string | null
          compare_at_price_rwf?: number | null
          condition?: Database["public"]["Enums"]["product_condition"]
          created_at?: string
          description?: string | null
          id?: string
          is_affiliate_enabled?: boolean
          is_featured?: boolean
          model?: string | null
          name?: string
          price_rwf?: number
          rejection_reason?: string | null
          shop_id?: string
          slug?: string
          specs?: NonNullable<Json>
          status?: Database["public"]["Enums"]["product_status"]
          stock?: number
          updated_at?: string
          view_count?: number
          warranty?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          account_status: string
          avatar_url: string | null
          created_at: string
          full_name: string | null
          id: string
          must_change_password: boolean
          phone: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_status?: string
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id: string
          must_change_password?: boolean
          phone?: string | null
          updated_at?: string
        }
        Update: {
          account_status?: string
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          must_change_password?: boolean
          phone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      seller_verifications: {
        Row: {
          business_registration: string | null
          id_number: string | null
          id_type: string | null
          notes: string | null
          owner_id: string
          shop_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          business_registration?: string | null
          id_number?: string | null
          id_type?: string | null
          notes?: string | null
          owner_id: string
          shop_id: string
          updated_at?: string
        }
        Update: {
          business_registration?: string | null
          id_number?: string | null
          id_type?: string | null
          notes?: string | null
          owner_id?: string
          shop_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "seller_verifications_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: true
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      shop_spotlights: {
        Row: {
          cloudinary_public_id: string | null
          created_at: string
          description: string | null
          ends_at: string | null
          id: string
          image_url: string
          rejection_reason: string | null
          requested_by: string | null
          shop_id: string
          sort_order: number
          starts_at: string | null
          status: Database["public"]["Enums"]["spotlight_status"]
          storage_path: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cloudinary_public_id?: string | null
          created_at?: string
          description?: string | null
          ends_at?: string | null
          id?: string
          image_url: string
          rejection_reason?: string | null
          requested_by?: string | null
          shop_id: string
          sort_order?: number
          starts_at?: string | null
          status?: Database["public"]["Enums"]["spotlight_status"]
          storage_path?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          cloudinary_public_id?: string | null
          created_at?: string
          description?: string | null
          ends_at?: string | null
          id?: string
          image_url?: string
          rejection_reason?: string | null
          requested_by?: string | null
          shop_id?: string
          sort_order?: number
          starts_at?: string | null
          status?: Database["public"]["Enums"]["spotlight_status"]
          storage_path?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "shop_spotlights_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      shops: {
        Row: {
          address: string | null
          approved_at: string | null
          business_type: string
          contact_name: string | null
          cover_url: string | null
          created_at: string
          description: string | null
          district_id: string | null
          email: string | null
          id: string
          is_demo: boolean
          logo_url: string | null
          name: string
          owner_id: string | null
          phone: string | null
          rejection_reason: string | null
          slug: string
          status: Database["public"]["Enums"]["verification_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          approved_at?: string | null
          business_type?: string
          contact_name?: string | null
          cover_url?: string | null
          created_at?: string
          description?: string | null
          district_id?: string | null
          email?: string | null
          id?: string
          is_demo?: boolean
          logo_url?: string | null
          name: string
          owner_id?: string | null
          phone?: string | null
          rejection_reason?: string | null
          slug: string
          status?: Database["public"]["Enums"]["verification_status"]
          updated_at?: string
        }
        Update: {
          address?: string | null
          approved_at?: string | null
          business_type?: string
          contact_name?: string | null
          cover_url?: string | null
          created_at?: string
          description?: string | null
          district_id?: string | null
          email?: string | null
          id?: string
          is_demo?: boolean
          logo_url?: string | null
          name?: string
          owner_id?: string | null
          phone?: string | null
          rejection_reason?: string | null
          slug?: string
          status?: Database["public"]["Enums"]["verification_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "shops_district_id_fkey"
            columns: ["district_id"]
            isOneToOne: false
            referencedRelation: "districts"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      wishlists: {
        Row: {
          created_at: string
          product_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          product_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          product_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wishlists_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_list_users: {
        Args: { _search?: string }
        Returns: {
          account_status: string
          created_at: string
          email: string
          full_name: string
          id: string
          last_sign_in_at: string
          phone: string
          roles: Database["public"]["Enums"]["app_role"][]
        }[]
      }
      admin_overview: { Args: Record<PropertyKey, never>; Returns: Json }
      can_manage_product: {
        Args: { _product_id: string; _user_id: string }
        Returns: boolean
      }
      checkout_config: { Args: Record<PropertyKey, never>; Returns: Json }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      increment_product_view: {
        Args: { _product_id: string }
        Returns: undefined
      }
      is_staff: { Args: { _user_id: string }; Returns: boolean }
      owns_shop: {
        Args: { _shop_id: string; _user_id: string }
        Returns: boolean
      }
      place_order: {
        Args: {
          _customer_name: string
          _customer_phone: string
          _district: string
          _idempotency_key: string
          _instructions: string
          _items: Json
          _latitude: number
          _longitude: number
          _sector: string
          _street: string
        }
        Returns: Json
      }
      setting_bool: {
        Args: { _default: boolean; _key: string }
        Returns: boolean
      }
      shop_is_approved: { Args: { _shop_id: string }; Returns: boolean }
      write_audit: {
        Args: {
          _action: string
          _details: Json
          _entity_id: string
          _entity_type: string
        }
        Returns: undefined
      }
    }
    Enums: {
      app_role: "super_admin" | "admin" | "seller" | "customer" | "affiliate"
      order_status:
        | "pending"
        | "whatsapp_contacted"
        | "confirmed"
        | "processing"
        | "shipped"
        | "delivered"
        | "cancelled"
      product_condition: "new" | "refurbished" | "used"
      product_status: "pending" | "approved" | "rejected" | "removed"
      spotlight_status: "pending" | "approved" | "rejected" | "ended"
      verification_status:
        | "unverified"
        | "pending"
        | "approved"
        | "rejected"
        | "suspended"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["super_admin", "admin", "seller", "customer", "affiliate"],
      order_status: [
        "pending",
        "whatsapp_contacted",
        "confirmed",
        "processing",
        "shipped",
        "delivered",
        "cancelled",
      ],
      product_condition: ["new", "refurbished", "used"],
      product_status: ["pending", "approved", "rejected", "removed"],
      spotlight_status: ["pending", "approved", "rejected", "ended"],
      verification_status: [
        "unverified",
        "pending",
        "approved",
        "rejected",
        "suspended",
      ],
    },
  },
} as const
