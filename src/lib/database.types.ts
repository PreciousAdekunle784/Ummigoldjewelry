
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "graphql_public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "graphql":
{ Args: { "extensions"?: Json,"operationName"?: string,"query"?: string,"variables"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
            "admin_users": {
                  Row: {
                    "created_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"user_id": string
                  }
                  Update: {
                    "created_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"blog_categories": {
                  Row: {
                    "id": string,"name": string,"position": number,"slug": string
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: string,"name": string,"position"?: number,"slug": string
                  }
                  Update: {
                    "id"?: string,"name"?: string,"position"?: number,"slug"?: string
                  }
                  Relationships: [
                    
                  ]
                },"blog_posts": {
                  Row: {
                    "author": string,"body": string,"category_id": string | null,"created_at": string,"excerpt": string,"id": string,"image_alt": string,"image_path": string | null,"is_featured": boolean,"published_at": string | null,"seo_description": string,"seo_title": string,"slug": string,"status": string,"title": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "author"?: string,"body"?: string,"category_id"?: string | null,"created_at"?: string,"excerpt"?: string,"id"?: string,"image_alt"?: string,"image_path"?: string | null,"is_featured"?: boolean,"published_at"?: string | null,"seo_description"?: string,"seo_title"?: string,"slug": string,"status"?: string,"title": string,"updated_at"?: string
                  }
                  Update: {
                    "author"?: string,"body"?: string,"category_id"?: string | null,"created_at"?: string,"excerpt"?: string,"id"?: string,"image_alt"?: string,"image_path"?: string | null,"is_featured"?: boolean,"published_at"?: string | null,"seo_description"?: string,"seo_title"?: string,"slug"?: string,"status"?: string,"title"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "blog_posts_category_id_fkey"
      columns: ["category_id"]
isOneToOne: false
      referencedRelation: "blog_categories"
      referencedColumns: ["id"]
    }
                  ]
                },"cart_items": {
                  Row: {
                    "added_at": string,"cart_id": string,"quantity": number,"variant_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "added_at"?: string,"cart_id": string,"quantity": number,"variant_id": string
                  }
                  Update: {
                    "added_at"?: string,"cart_id"?: string,"quantity"?: number,"variant_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "cart_items_cart_id_fkey"
      columns: ["cart_id"]
isOneToOne: false
      referencedRelation: "carts"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "cart_items_variant_id_fkey"
      columns: ["variant_id"]
isOneToOne: false
      referencedRelation: "product_variants"
      referencedColumns: ["id"]
    }
                  ]
                },"carts": {
                  Row: {
                    "discount_code": string | null,"id": string,"updated_at": string,"user_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "discount_code"?: string | null,"id"?: string,"updated_at"?: string,"user_id"?: string | null
                  }
                  Update: {
                    "discount_code"?: string | null,"id"?: string,"updated_at"?: string,"user_id"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"collections": {
                  Row: {
                    "created_at": string,"description": string,"id": string,"image_path": string | null,"is_featured": boolean,"is_published": boolean,"kind": string,"name": string,"parent_id": string | null,"position": number,"rule": string | null,"size_guide": boolean,"slug": string,"spec_keys": (string)[]
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"description"?: string,"id"?: string,"image_path"?: string | null,"is_featured"?: boolean,"is_published"?: boolean,"kind"?: string,"name": string,"parent_id"?: string | null,"position"?: number,"rule"?: string | null,"size_guide"?: boolean,"slug": string,"spec_keys"?: (string)[]
                  }
                  Update: {
                    "created_at"?: string,"description"?: string,"id"?: string,"image_path"?: string | null,"is_featured"?: boolean,"is_published"?: boolean,"kind"?: string,"name"?: string,"parent_id"?: string | null,"position"?: number,"rule"?: string | null,"size_guide"?: boolean,"slug"?: string,"spec_keys"?: (string)[]
                  }
                  Relationships: [
                    {
      foreignKeyName: "collections_parent_id_fkey"
      columns: ["parent_id"]
isOneToOne: false
      referencedRelation: "collections"
      referencedColumns: ["id"]
    }
                  ]
                },"contact_messages": {
                  Row: {
                    "created_at": string,"email": string,"id": string,"is_handled": boolean,"message": string,"name": string,"phone": string,"subject": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"email": string,"id"?: string,"is_handled"?: boolean,"message": string,"name": string,"phone"?: string,"subject"?: string
                  }
                  Update: {
                    "created_at"?: string,"email"?: string,"id"?: string,"is_handled"?: boolean,"message"?: string,"name"?: string,"phone"?: string,"subject"?: string
                  }
                  Relationships: [
                    
                  ]
                },"customer_notes": {
                  Row: {
                    "note": string,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "note"?: string,"updated_at"?: string,"user_id": string
                  }
                  Update: {
                    "note"?: string,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "customer_notes_user_id_fkey"
      columns: ["user_id"]
isOneToOne: true
      referencedRelation: "admin_customers"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "customer_notes_user_id_fkey"
      columns: ["user_id"]
isOneToOne: true
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"discounts": {
                  Row: {
                    "code": string,"created_at": string,"ends_at": string | null,"id": string,"is_active": boolean,"max_uses": number | null,"min_subtotal": number,"starts_at": string | null,"type": string,"uses": number,"value": number
                  }
                  ComputedFields: never
                  Insert: {
                    "code": string,"created_at"?: string,"ends_at"?: string | null,"id"?: string,"is_active"?: boolean,"max_uses"?: number | null,"min_subtotal"?: number,"starts_at"?: string | null,"type": string,"uses"?: number,"value"?: number
                  }
                  Update: {
                    "code"?: string,"created_at"?: string,"ends_at"?: string | null,"id"?: string,"is_active"?: boolean,"max_uses"?: number | null,"min_subtotal"?: number,"starts_at"?: string | null,"type"?: string,"uses"?: number,"value"?: number
                  }
                  Relationships: [
                    
                  ]
                },"faqs": {
                  Row: {
                    "answer": string,"id": string,"position": number,"question": string,"topic": string
                  }
                  ComputedFields: never
                  Insert: {
                    "answer": string,"id"?: string,"position"?: number,"question": string,"topic"?: string
                  }
                  Update: {
                    "answer"?: string,"id"?: string,"position"?: number,"question"?: string,"topic"?: string
                  }
                  Relationships: [
                    
                  ]
                },"gold_purities": {
                  Row: {
                    "code": string,"fineness": string,"id": string,"is_active": boolean,"position": number
                  }
                  ComputedFields: never
                  Insert: {
                    "code": string,"fineness": string,"id"?: string,"is_active"?: boolean,"position"?: number
                  }
                  Update: {
                    "code"?: string,"fineness"?: string,"id"?: string,"is_active"?: boolean,"position"?: number
                  }
                  Relationships: [
                    
                  ]
                },"newsletter_subscribers": {
                  Row: {
                    "created_at": string,"email": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"email": string
                  }
                  Update: {
                    "created_at"?: string,"email"?: string
                  }
                  Relationships: [
                    
                  ]
                },"order_events": {
                  Row: {
                    "created_at": string,"id": number,"is_public": boolean,"message": string,"order_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: never,"is_public"?: boolean,"message": string,"order_id": string
                  }
                  Update: {
                    "created_at"?: string,"id"?: never,"is_public"?: boolean,"message"?: string,"order_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "order_events_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "orders"
      referencedColumns: ["id"]
    }
                  ]
                },"order_items": {
                  Row: {
                    "id": string,"image_path": string | null,"name": string,"order_id": string,"product_id": string | null,"quantity": number,"sku": string | null,"unit_price": number,"variant_id": string | null,"variant_label": string
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: string,"image_path"?: string | null,"name": string,"order_id": string,"product_id"?: string | null,"quantity": number,"sku"?: string | null,"unit_price": number,"variant_id"?: string | null,"variant_label"?: string
                  }
                  Update: {
                    "id"?: string,"image_path"?: string | null,"name"?: string,"order_id"?: string,"product_id"?: string | null,"quantity"?: number,"sku"?: string | null,"unit_price"?: number,"variant_id"?: string | null,"variant_label"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "order_items_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "orders"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "order_items_product_id_fkey"
      columns: ["product_id"]
isOneToOne: false
      referencedRelation: "product_cards"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "order_items_product_id_fkey"
      columns: ["product_id"]
isOneToOne: false
      referencedRelation: "products"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "order_items_variant_id_fkey"
      columns: ["variant_id"]
isOneToOne: false
      referencedRelation: "product_variants"
      referencedColumns: ["id"]
    }
                  ]
                },"orders": {
                  Row: {
                    "access_token": string,"address": NonNullable<Json>,"admin_note": string,"carrier": string,"created_at": string,"currency": string,"customer_note": string,"discount_code": string | null,"discount_total": number,"email": string,"full_name": string,"id": string,"number": string,"paid_at": string | null,"payment_provider": string,"payment_reference": string | null,"payment_status": string,"phone": string,"shipping_method": string,"shipping_total": number,"status": string,"subtotal": number,"total": number,"tracking_number": string,"tracking_url": string,"updated_at": string,"user_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "access_token"?: string,"address": NonNullable<Json>,"admin_note"?: string,"carrier"?: string,"created_at"?: string,"currency": string,"customer_note"?: string,"discount_code"?: string | null,"discount_total"?: number,"email": string,"full_name": string,"id"?: string,"number"?: string,"paid_at"?: string | null,"payment_provider": string,"payment_reference"?: string | null,"payment_status"?: string,"phone": string,"shipping_method": string,"shipping_total"?: number,"status"?: string,"subtotal": number,"total": number,"tracking_number"?: string,"tracking_url"?: string,"updated_at"?: string,"user_id"?: string | null
                  }
                  Update: {
                    "access_token"?: string,"address"?: NonNullable<Json>,"admin_note"?: string,"carrier"?: string,"created_at"?: string,"currency"?: string,"customer_note"?: string,"discount_code"?: string | null,"discount_total"?: number,"email"?: string,"full_name"?: string,"id"?: string,"number"?: string,"paid_at"?: string | null,"payment_provider"?: string,"payment_reference"?: string | null,"payment_status"?: string,"phone"?: string,"shipping_method"?: string,"shipping_total"?: number,"status"?: string,"subtotal"?: number,"total"?: number,"tracking_number"?: string,"tracking_url"?: string,"updated_at"?: string,"user_id"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"pages": {
                  Row: {
                    "body": string,"intro": string,"is_draft": boolean,"slug": string,"title": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "body"?: string,"intro"?: string,"is_draft"?: boolean,"slug": string,"title": string,"updated_at"?: string
                  }
                  Update: {
                    "body"?: string,"intro"?: string,"is_draft"?: boolean,"slug"?: string,"title"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"product_collections": {
                  Row: {
                    "collection_id": string,"product_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "collection_id": string,"product_id": string
                  }
                  Update: {
                    "collection_id"?: string,"product_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "product_collections_collection_id_fkey"
      columns: ["collection_id"]
isOneToOne: false
      referencedRelation: "collections"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "product_collections_product_id_fkey"
      columns: ["product_id"]
isOneToOne: false
      referencedRelation: "product_cards"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "product_collections_product_id_fkey"
      columns: ["product_id"]
isOneToOne: false
      referencedRelation: "products"
      referencedColumns: ["id"]
    }
                  ]
                },"product_images": {
                  Row: {
                    "alt": string,"id": string,"path": string,"position": number,"product_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "alt"?: string,"id"?: string,"path": string,"position"?: number,"product_id": string
                  }
                  Update: {
                    "alt"?: string,"id"?: string,"path"?: string,"position"?: number,"product_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "product_images_product_id_fkey"
      columns: ["product_id"]
isOneToOne: false
      referencedRelation: "product_cards"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "product_images_product_id_fkey"
      columns: ["product_id"]
isOneToOne: false
      referencedRelation: "products"
      referencedColumns: ["id"]
    }
                  ]
                },"product_variants": {
                  Row: {
                    "color": string,"id": string,"material": string,"position": number,"price": number | null,"product_id": string,"purity": string | null,"size": string,"sku": string | null,"stock": number
                  }
                  ComputedFields: never
                  Insert: {
                    "color"?: string,"id"?: string,"material"?: string,"position"?: number,"price"?: number | null,"product_id": string,"purity"?: string | null,"size"?: string,"sku"?: string | null,"stock"?: number
                  }
                  Update: {
                    "color"?: string,"id"?: string,"material"?: string,"position"?: number,"price"?: number | null,"product_id"?: string,"purity"?: string | null,"size"?: string,"sku"?: string | null,"stock"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "product_variants_product_id_fkey"
      columns: ["product_id"]
isOneToOne: false
      referencedRelation: "product_cards"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "product_variants_product_id_fkey"
      columns: ["product_id"]
isOneToOne: false
      referencedRelation: "products"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "product_variants_purity_fkey"
      columns: ["purity"]
isOneToOne: false
      referencedRelation: "gold_purities"
      referencedColumns: ["code"]
    }
                  ]
                },"products": {
                  Row: {
                    "attributes": NonNullable<Json>,"care": string,"compare_at_price": number | null,"created_at": string,"department_id": string | null,"description": string,"diamond_carat": number | null,"fineness": string,"id": string,"is_bestseller": boolean,"is_featured": boolean,"metal": string,"name": string,"price": number,"purity": string | null,"seo_description": string,"seo_title": string,"slug": string,"specs": NonNullable<Json>,"status": string,"tagline": string,"units_sold": number,"updated_at": string,"weight_grams": number | null
                  }
                  ComputedFields: never
                  Insert: {
                    "attributes"?: NonNullable<Json>,"care"?: string,"compare_at_price"?: number | null,"created_at"?: string,"department_id"?: string | null,"description"?: string,"diamond_carat"?: number | null,"fineness"?: string,"id"?: string,"is_bestseller"?: boolean,"is_featured"?: boolean,"metal"?: string,"name": string,"price": number,"purity"?: string | null,"seo_description"?: string,"seo_title"?: string,"slug": string,"specs"?: NonNullable<Json>,"status"?: string,"tagline"?: string,"units_sold"?: number,"updated_at"?: string,"weight_grams"?: number | null
                  }
                  Update: {
                    "attributes"?: NonNullable<Json>,"care"?: string,"compare_at_price"?: number | null,"created_at"?: string,"department_id"?: string | null,"description"?: string,"diamond_carat"?: number | null,"fineness"?: string,"id"?: string,"is_bestseller"?: boolean,"is_featured"?: boolean,"metal"?: string,"name"?: string,"price"?: number,"purity"?: string | null,"seo_description"?: string,"seo_title"?: string,"slug"?: string,"specs"?: NonNullable<Json>,"status"?: string,"tagline"?: string,"units_sold"?: number,"updated_at"?: string,"weight_grams"?: number | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "products_department_id_fkey"
      columns: ["department_id"]
isOneToOne: false
      referencedRelation: "collections"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "products_purity_fkey"
      columns: ["purity"]
isOneToOne: false
      referencedRelation: "gold_purities"
      referencedColumns: ["code"]
    }
                  ]
                },"profiles": {
                  Row: {
                    "created_at": string,"email": string,"full_name": string,"id": string,"phone": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"email": string,"full_name"?: string,"id": string,"phone"?: string
                  }
                  Update: {
                    "created_at"?: string,"email"?: string,"full_name"?: string,"id"?: string,"phone"?: string
                  }
                  Relationships: [
                    
                  ]
                },"rate_limits": {
                  Row: {
                    "hit_at": string,"key": string
                  }
                  ComputedFields: never
                  Insert: {
                    "hit_at"?: string,"key": string
                  }
                  Update: {
                    "hit_at"?: string,"key"?: string
                  }
                  Relationships: [
                    
                  ]
                },"reviews": {
                  Row: {
                    "author_name": string,"body": string,"created_at": string,"id": string,"product_id": string,"rating": number,"status": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "author_name": string,"body"?: string,"created_at"?: string,"id"?: string,"product_id": string,"rating": number,"status"?: string,"user_id": string
                  }
                  Update: {
                    "author_name"?: string,"body"?: string,"created_at"?: string,"id"?: string,"product_id"?: string,"rating"?: number,"status"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "reviews_product_id_fkey"
      columns: ["product_id"]
isOneToOne: false
      referencedRelation: "product_cards"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "reviews_product_id_fkey"
      columns: ["product_id"]
isOneToOne: false
      referencedRelation: "products"
      referencedColumns: ["id"]
    }
                  ]
                },"shipping_methods": {
                  Row: {
                    "countries": (string)[],"estimate": string,"free_over": number | null,"id": string,"is_active": boolean,"name": string,"position": number,"price": number
                  }
                  ComputedFields: never
                  Insert: {
                    "countries"?: (string)[],"estimate"?: string,"free_over"?: number | null,"id"?: string,"is_active"?: boolean,"name": string,"position"?: number,"price"?: number
                  }
                  Update: {
                    "countries"?: (string)[],"estimate"?: string,"free_over"?: number | null,"id"?: string,"is_active"?: boolean,"name"?: string,"position"?: number,"price"?: number
                  }
                  Relationships: [
                    
                  ]
                },"site_content": {
                  Row: {
                    "key": string,"updated_at": string,"value": NonNullable<Json>
                  }
                  ComputedFields: never
                  Insert: {
                    "key": string,"updated_at"?: string,"value"?: NonNullable<Json>
                  }
                  Update: {
                    "key"?: string,"updated_at"?: string,"value"?: NonNullable<Json>
                  }
                  Relationships: [
                    
                  ]
                },"spec_fields": {
                  Row: {
                    "hint": string,"id": string,"is_filter": boolean,"is_highlight": boolean,"is_system": boolean,"key": string,"label": string,"options": string,"position": number,"type": string,"unit": string
                  }
                  ComputedFields: never
                  Insert: {
                    "hint"?: string,"id"?: string,"is_filter"?: boolean,"is_highlight"?: boolean,"is_system"?: boolean,"key": string,"label": string,"options"?: string,"position"?: number,"type"?: string,"unit"?: string
                  }
                  Update: {
                    "hint"?: string,"id"?: string,"is_filter"?: boolean,"is_highlight"?: boolean,"is_system"?: boolean,"key"?: string,"label"?: string,"options"?: string,"position"?: number,"type"?: string,"unit"?: string
                  }
                  Relationships: [
                    
                  ]
                },"testimonials": {
                  Row: {
                    "author": string,"created_at": string,"detail": string,"id": string,"is_published": boolean,"position": number,"quote": string
                  }
                  ComputedFields: never
                  Insert: {
                    "author": string,"created_at"?: string,"detail"?: string,"id"?: string,"is_published"?: boolean,"position"?: number,"quote": string
                  }
                  Update: {
                    "author"?: string,"created_at"?: string,"detail"?: string,"id"?: string,"is_published"?: boolean,"position"?: number,"quote"?: string
                  }
                  Relationships: [
                    
                  ]
                },"wishlist_items": {
                  Row: {
                    "added_at": string,"cart_id": string,"product_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "added_at"?: string,"cart_id": string,"product_id": string
                  }
                  Update: {
                    "added_at"?: string,"cart_id"?: string,"product_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "wishlist_items_cart_id_fkey"
      columns: ["cart_id"]
isOneToOne: false
      referencedRelation: "carts"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "wishlist_items_product_id_fkey"
      columns: ["product_id"]
isOneToOne: false
      referencedRelation: "product_cards"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "wishlist_items_product_id_fkey"
      columns: ["product_id"]
isOneToOne: false
      referencedRelation: "products"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Views: {
            "admin_customers": {
                  Row: {
                    "created_at": string,"email": string,"full_name": string,"id": string,"last_order_at": string | null,"orders": number,"phone": string,"spent": number
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                },"product_cards": {
                  Row: {
                    "attributes": NonNullable<Json>,"category_name": string | null,"collection_slugs": (string)[] | null,"compare_at_price": number | null,"created_at": string,"department_name": string | null,"department_slug": string | null,"diamond_carat": number | null,"fineness": string | null,"id": string,"images": Json | null,"is_bestseller": boolean,"is_featured": boolean,"is_new": boolean | null,"max_price": number,"metal": string,"min_price": number,"name": string,"only_variant_id": string | null,"price": number,"purities": (string)[],"search_text": string | null,"slug": string,"status": string,"stock": number,"tagline": string,"units_sold": number,"variant_count": number,"weight_grams": number | null
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                }
          }
          Functions: {
            "admin_analytics":
{ Args: { "p_days"?: number }; Returns: Json
                           },
"allow_attempt":
{ Args: { "p_key": string,"p_max": number,"p_seconds": number }; Returns: boolean
                           },
"cancel_order":
{ Args: { "p_order": string,"p_reason": string }; Returns: boolean
                           },
"claim_cart":
{ Args: { "p_guest": string,"p_user": string }; Returns: string
                           },
"is_admin":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"mark_order_paid":
{ Args: { "p_order": string,"p_reference": string }; Returns: boolean
                           },
"place_order":
{ Args: { "p_address": Json,"p_cart": string,"p_currency": string,"p_customer": Json,"p_expected_total": number,"p_provider": string,"p_shipping": string,"p_user": string }; Returns: Json
                           },
"quote_cart":
{ Args: { "p_cart": string,"p_country"?: string,"p_shipping"?: string }; Returns: Json
                           },
"save_product":
{ Args: { "p": Json }; Returns: string
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "graphql_public": {
          Enums: {
            
          }
        },"public": {
          Enums: {
            
          }
        }
} as const
