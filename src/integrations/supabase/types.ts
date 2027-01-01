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
    PostgrestVersion: "14.15"
  }
  public: {
    Tables: {
      admin_coupons: {
        Row: {
          all_products: boolean
          amount_off: number | null
          code: string
          created_at: string
          created_by: string | null
          currency: string
          disabled_at: string | null
          discount_type: string
          environment: string
          expires_at: string | null
          id: string
          last_synced_at: string | null
          max_redemptions: number | null
          min_amount: number | null
          percent_off: number | null
          product_slugs: string[]
          source: string
          stripe_active: boolean | null
          stripe_coupon_id: string
          stripe_promotion_code_id: string
          times_redeemed: number
        }
        ComputedFields: never
        Insert: {
          all_products?: boolean
          amount_off?: number | null
          code: string
          created_at?: string
          created_by?: string | null
          currency?: string
          disabled_at?: string | null
          discount_type: string
          environment: string
          expires_at?: string | null
          id?: string
          last_synced_at?: string | null
          max_redemptions?: number | null
          min_amount?: number | null
          percent_off?: number | null
          product_slugs?: string[]
          source?: string
          stripe_active?: boolean | null
          stripe_coupon_id: string
          stripe_promotion_code_id: string
          times_redeemed?: number
        }
        Update: {
          all_products?: boolean
          amount_off?: number | null
          code?: string
          created_at?: string
          created_by?: string | null
          currency?: string
          disabled_at?: string | null
          discount_type?: string
          environment?: string
          expires_at?: string | null
          id?: string
          last_synced_at?: string | null
          max_redemptions?: number | null
          min_amount?: number | null
          percent_off?: number | null
          product_slugs?: string[]
          source?: string
          stripe_active?: boolean | null
          stripe_coupon_id?: string
          stripe_promotion_code_id?: string
          times_redeemed?: number
        }
        Relationships: []
      }
      app_settings: {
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
          value?: NonNullable<Json>
        }
        Update: {
          key?: string
          updated_at?: string
          updated_by?: string | null
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      billingo_invoice_logs: {
        Row: {
          billingo_invoice_id: number | null
          created_at: string
          error_code: string | null
          error_message: string | null
          id: string
          invoice_number: string | null
          order_id: string | null
          order_number: string
          source: string
          status: string
        }
        ComputedFields: never
        Insert: {
          billingo_invoice_id?: number | null
          created_at?: string
          error_code?: string | null
          error_message?: string | null
          id?: string
          invoice_number?: string | null
          order_id?: string | null
          order_number?: string
          source?: string
          status?: string
        }
        Update: {
          billingo_invoice_id?: number | null
          created_at?: string
          error_code?: string | null
          error_message?: string | null
          id?: string
          invoice_number?: string | null
          order_id?: string | null
          order_number?: string
          source?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "billingo_invoice_logs_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      billingo_invoice_snapshots: {
        Row: {
          billingo_invoice_id: number
          created_at: string
          currency: string | null
          fetched_at: string
          fulfillment_date: string | null
          gross_total: number | null
          id: string
          invoice_date: string | null
          invoice_number: string | null
          invoice_type: string | null
          items: NonNullable<Json>
          net_total: number | null
          order_id: string | null
          paid: boolean | null
          payment_method: string | null
          raw: Json | null
          vat_labels: string[] | null
          vat_total: number | null
        }
        ComputedFields: never
        Insert: {
          billingo_invoice_id: number
          created_at?: string
          currency?: string | null
          fetched_at?: string
          fulfillment_date?: string | null
          gross_total?: number | null
          id?: string
          invoice_date?: string | null
          invoice_number?: string | null
          invoice_type?: string | null
          items?: NonNullable<Json>
          net_total?: number | null
          order_id?: string | null
          paid?: boolean | null
          payment_method?: string | null
          raw?: Json | null
          vat_labels?: string[] | null
          vat_total?: number | null
        }
        Update: {
          billingo_invoice_id?: number
          created_at?: string
          currency?: string | null
          fetched_at?: string
          fulfillment_date?: string | null
          gross_total?: number | null
          id?: string
          invoice_date?: string | null
          invoice_number?: string | null
          invoice_type?: string | null
          items?: NonNullable<Json>
          net_total?: number | null
          order_id?: string | null
          paid?: boolean | null
          payment_method?: string | null
          raw?: Json | null
          vat_labels?: string[] | null
          vat_total?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "billingo_invoice_snapshots_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      calculator_overrides: {
        Row: {
          file_name: string
          html: string
          key: string
          script: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          file_name?: string
          html: string
          key: string
          script?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          file_name?: string
          html?: string
          key?: string
          script?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      contact_submissions: {
        Row: {
          company: string | null
          contact_method: string | null
          contact_time: string | null
          created_at: string
          email: string
          first_name: string
          form_type: string
          id: string
          ip_address: string | null
          last_name: string
          message: string
          phone: string
          services: string[]
          tax_number: string | null
          updated_at: string
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          company?: string | null
          contact_method?: string | null
          contact_time?: string | null
          created_at?: string
          email: string
          first_name: string
          form_type: string
          id?: string
          ip_address?: string | null
          last_name: string
          message: string
          phone: string
          services?: string[]
          tax_number?: string | null
          updated_at?: string
          user_agent?: string | null
        }
        Update: {
          company?: string | null
          contact_method?: string | null
          contact_time?: string | null
          created_at?: string
          email?: string
          first_name?: string
          form_type?: string
          id?: string
          ip_address?: string | null
          last_name?: string
          message?: string
          phone?: string
          services?: string[]
          tax_number?: string | null
          updated_at?: string
          user_agent?: string | null
        }
        Relationships: []
      }
      coupon_attempts: {
        Row: {
          amount: number | null
          code: string
          created_at: string
          detail: string | null
          email: string | null
          environment: string
          id: string
          message: string
          order_number: string | null
          outcome: string
          price_id: string | null
          reason_code: string
        }
        ComputedFields: never
        Insert: {
          amount?: number | null
          code: string
          created_at?: string
          detail?: string | null
          email?: string | null
          environment?: string
          id?: string
          message?: string
          order_number?: string | null
          outcome?: string
          price_id?: string | null
          reason_code?: string
        }
        Update: {
          amount?: number | null
          code?: string
          created_at?: string
          detail?: string | null
          email?: string | null
          environment?: string
          id?: string
          message?: string
          order_number?: string | null
          outcome?: string
          price_id?: string | null
          reason_code?: string
        }
        Relationships: []
      }
      cron_call_nonces: {
        Row: {
          created_at: string
          job: string
          nonce: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          job: string
          nonce: string
        }
        Update: {
          created_at?: string
          job?: string
          nonce?: string
        }
        Relationships: []
      }
      custom_calculators: {
        Row: {
          created_at: string
          created_by: string | null
          html_en: string
          html_hu: string
          image_en_path: string | null
          image_hu_path: string | null
          intro_en: string
          intro_hu: string
          meta_description_en: string
          meta_description_hu: string
          meta_title_en: string
          meta_title_hu: string
          name_en: string
          name_hu: string
          position: number
          script_en: string
          script_hu: string
          slug: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          html_en: string
          html_hu: string
          image_en_path?: string | null
          image_hu_path?: string | null
          intro_en?: string
          intro_hu?: string
          meta_description_en?: string
          meta_description_hu?: string
          meta_title_en?: string
          meta_title_hu?: string
          name_en: string
          name_hu: string
          position?: number
          script_en?: string
          script_hu?: string
          slug: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          html_en?: string
          html_hu?: string
          image_en_path?: string | null
          image_hu_path?: string | null
          intro_en?: string
          intro_hu?: string
          meta_description_en?: string
          meta_description_hu?: string
          meta_title_en?: string
          meta_title_hu?: string
          name_en?: string
          name_hu?: string
          position?: number
          script_en?: string
          script_hu?: string
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
      custom_categories: {
        Row: {
          bundled: boolean
          created_at: string
          image_path: string | null
          key: string
          sort_order: number
          title: string
          title_en: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          bundled?: boolean
          created_at?: string
          image_path?: string | null
          key: string
          sort_order?: number
          title: string
          title_en: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          bundled?: boolean
          created_at?: string
          image_path?: string | null
          key?: string
          sort_order?: number
          title?: string
          title_en?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      custom_products: {
        Row: {
          category_key: string
          created_at: string
          created_by: string | null
          download_file_name: string | null
          download_storage_path: string | null
          features: string[]
          features_en: string[]
          image_path: string | null
          intro: string[]
          intro_en: string[]
          meta_description: string | null
          meta_description_en: string | null
          meta_title: string | null
          meta_title_en: string | null
          name: string
          name_en: string | null
          position: number
          slug: string
          source_file_name: string
          status: string
          stripe_error: string | null
          stripe_product_live: string | null
          stripe_product_sandbox: string | null
          summary: string | null
          summary_en: string | null
          tagline: string | null
          tiers: NonNullable<Json>
          updated_at: string
          why: string | null
          why_en: string | null
        }
        ComputedFields: never
        Insert: {
          category_key: string
          created_at?: string
          created_by?: string | null
          download_file_name?: string | null
          download_storage_path?: string | null
          features?: string[]
          features_en?: string[]
          image_path?: string | null
          intro?: string[]
          intro_en?: string[]
          meta_description?: string | null
          meta_description_en?: string | null
          meta_title?: string | null
          meta_title_en?: string | null
          name: string
          name_en?: string | null
          position?: number
          slug: string
          source_file_name?: string
          status?: string
          stripe_error?: string | null
          stripe_product_live?: string | null
          stripe_product_sandbox?: string | null
          summary?: string | null
          summary_en?: string | null
          tagline?: string | null
          tiers?: NonNullable<Json>
          updated_at?: string
          why?: string | null
          why_en?: string | null
        }
        Update: {
          category_key?: string
          created_at?: string
          created_by?: string | null
          download_file_name?: string | null
          download_storage_path?: string | null
          features?: string[]
          features_en?: string[]
          image_path?: string | null
          intro?: string[]
          intro_en?: string[]
          meta_description?: string | null
          meta_description_en?: string | null
          meta_title?: string | null
          meta_title_en?: string | null
          name?: string
          name_en?: string | null
          position?: number
          slug?: string
          source_file_name?: string
          status?: string
          stripe_error?: string | null
          stripe_product_live?: string | null
          stripe_product_sandbox?: string | null
          summary?: string | null
          summary_en?: string | null
          tagline?: string | null
          tiers?: NonNullable<Json>
          updated_at?: string
          why?: string | null
          why_en?: string | null
        }
        Relationships: []
      }
      deleted_orders: {
        Row: {
          billing_name: string | null
          currency: string
          deleted_at: string
          deleted_by: string | null
          deleted_by_email: string | null
          email: string | null
          id: string
          order_created_at: string | null
          order_number: string
          payment_provider: string | null
          payment_status: string | null
          product_name: string
          quantity: number
          reason: string | null
          tier_label: string | null
          total_price: number
        }
        ComputedFields: never
        Insert: {
          billing_name?: string | null
          currency?: string
          deleted_at?: string
          deleted_by?: string | null
          deleted_by_email?: string | null
          email?: string | null
          id?: string
          order_created_at?: string | null
          order_number: string
          payment_provider?: string | null
          payment_status?: string | null
          product_name: string
          quantity?: number
          reason?: string | null
          tier_label?: string | null
          total_price?: number
        }
        Update: {
          billing_name?: string | null
          currency?: string
          deleted_at?: string
          deleted_by?: string | null
          deleted_by_email?: string | null
          email?: string | null
          id?: string
          order_created_at?: string | null
          order_number?: string
          payment_provider?: string | null
          payment_status?: string | null
          product_name?: string
          quantity?: number
          reason?: string | null
          tier_label?: string | null
          total_price?: number
        }
        Relationships: []
      }
      demo_requests: {
        Row: {
          closed_at: string | null
          company_name: string | null
          created_at: string
          download_count: number
          email: string
          expires_at: string
          hwid: string | null
          id: string
          ip_address: string | null
          last_downloaded_at: string | null
          max_downloads: number
          name: string
          phone: string | null
          product_name: string
          product_slug: string
          tax_number: string | null
          test_until: string | null
          token: string
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          closed_at?: string | null
          company_name?: string | null
          created_at?: string
          download_count?: number
          email: string
          expires_at: string
          hwid?: string | null
          id?: string
          ip_address?: string | null
          last_downloaded_at?: string | null
          max_downloads?: number
          name: string
          phone?: string | null
          product_name: string
          product_slug: string
          tax_number?: string | null
          test_until?: string | null
          token: string
          user_agent?: string | null
        }
        Update: {
          closed_at?: string | null
          company_name?: string | null
          created_at?: string
          download_count?: number
          email?: string
          expires_at?: string
          hwid?: string | null
          id?: string
          ip_address?: string | null
          last_downloaded_at?: string | null
          max_downloads?: number
          name?: string
          phone?: string | null
          product_name?: string
          product_slug?: string
          tax_number?: string | null
          test_until?: string | null
          token?: string
          user_agent?: string | null
        }
        Relationships: []
      }
      free_download_requests: {
        Row: {
          closed_at: string | null
          created_at: string
          download_count: number
          email: string
          expires_at: string
          file_name: string
          id: string
          ip_address: string | null
          last_downloaded_at: string | null
          max_downloads: number
          name: string
          phone: string | null
          product_name: string
          product_slug: string
          storage_path: string
          token: string
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          closed_at?: string | null
          created_at?: string
          download_count?: number
          email: string
          expires_at: string
          file_name: string
          id?: string
          ip_address?: string | null
          last_downloaded_at?: string | null
          max_downloads?: number
          name: string
          phone?: string | null
          product_name: string
          product_slug: string
          storage_path: string
          token: string
          user_agent?: string | null
        }
        Update: {
          closed_at?: string | null
          created_at?: string
          download_count?: number
          email?: string
          expires_at?: string
          file_name?: string
          id?: string
          ip_address?: string | null
          last_downloaded_at?: string | null
          max_downloads?: number
          name?: string
          phone?: string | null
          product_name?: string
          product_slug?: string
          storage_path?: string
          token?: string
          user_agent?: string | null
        }
        Relationships: []
      }
      monthly_stats_snapshots: {
        Row: {
          closed_at: string
          id: string
          month: number
          orders_count: number
          paid_count: number
          product_name: string
          product_slug: string
          revenue: number
          views: number
          year: number
        }
        ComputedFields: never
        Insert: {
          closed_at?: string
          id?: string
          month: number
          orders_count?: number
          paid_count?: number
          product_name?: string
          product_slug: string
          revenue?: number
          views?: number
          year: number
        }
        Update: {
          closed_at?: string
          id?: string
          month?: number
          orders_count?: number
          paid_count?: number
          product_name?: string
          product_slug?: string
          revenue?: number
          views?: number
          year?: number
        }
        Relationships: []
      }
      newsletter_blocklist: {
        Row: {
          created_at: string
          created_by: string | null
          email: string
          id: string
          note: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          email: string
          id?: string
          note?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          email?: string
          id?: string
          note?: string | null
        }
        Relationships: []
      }
      newsletter_campaigns: {
        Row: {
          body_html: string
          created_by: string | null
          created_by_email: string | null
          failed_count: number
          id: string
          recipients: number
          sent_at: string
          sent_count: number
          subject: string
          test_only: boolean
        }
        ComputedFields: never
        Insert: {
          body_html?: string
          created_by?: string | null
          created_by_email?: string | null
          failed_count?: number
          id?: string
          recipients?: number
          sent_at?: string
          sent_count?: number
          subject: string
          test_only?: boolean
        }
        Update: {
          body_html?: string
          created_by?: string | null
          created_by_email?: string | null
          failed_count?: number
          id?: string
          recipients?: number
          sent_at?: string
          sent_count?: number
          subject?: string
          test_only?: boolean
        }
        Relationships: []
      }
      newsletter_subscribers: {
        Row: {
          company: string | null
          confirm_token: string | null
          confirmed_at: string | null
          created_at: string
          email: string
          first_name: string
          id: string
          ip_address: string | null
          last_name: string
          phone: string | null
          provider_error: string | null
          provider_name: string | null
          provider_synced_at: string | null
          source: string
          status: string
          unsubscribed_at: string | null
          updated_at: string
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          company?: string | null
          confirm_token?: string | null
          confirmed_at?: string | null
          created_at?: string
          email: string
          first_name: string
          id?: string
          ip_address?: string | null
          last_name: string
          phone?: string | null
          provider_error?: string | null
          provider_name?: string | null
          provider_synced_at?: string | null
          source?: string
          status?: string
          unsubscribed_at?: string | null
          updated_at?: string
          user_agent?: string | null
        }
        Update: {
          company?: string | null
          confirm_token?: string | null
          confirmed_at?: string | null
          created_at?: string
          email?: string
          first_name?: string
          id?: string
          ip_address?: string | null
          last_name?: string
          phone?: string | null
          provider_error?: string | null
          provider_name?: string | null
          provider_synced_at?: string | null
          source?: string
          status?: string
          unsubscribed_at?: string | null
          updated_at?: string
          user_agent?: string | null
        }
        Relationships: []
      }
      order_alerts_sent: {
        Row: {
          alert_type: string
          id: string
          order_number: string
          sent_at: string
        }
        ComputedFields: never
        Insert: {
          alert_type: string
          id?: string
          order_number: string
          sent_at?: string
        }
        Update: {
          alert_type?: string
          id?: string
          order_number?: string
          sent_at?: string
        }
        Relationships: []
      }
      order_downloads: {
        Row: {
          closed_at: string | null
          created_at: string
          download_count: number
          email: string
          expires_at: string
          file_name: string
          id: string
          last_downloaded_at: string | null
          max_downloads: number
          order_id: string
          order_number: string
          product_slug: string
          storage_path: string
          token: string
        }
        ComputedFields: never
        Insert: {
          closed_at?: string | null
          created_at?: string
          download_count?: number
          email: string
          expires_at: string
          file_name: string
          id?: string
          last_downloaded_at?: string | null
          max_downloads?: number
          order_id: string
          order_number: string
          product_slug: string
          storage_path: string
          token: string
        }
        Update: {
          closed_at?: string | null
          created_at?: string
          download_count?: number
          email?: string
          expires_at?: string
          file_name?: string
          id?: string
          last_downloaded_at?: string | null
          max_downloads?: number
          order_id?: string
          order_number?: string
          product_slug?: string
          storage_path?: string
          token?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_downloads_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          address_line: string
          billing_name: string
          billingo_invoice_id: number | null
          billingo_invoice_number: string | null
          checkout_environment: string | null
          checkout_session_id: string | null
          checkout_token: string
          city: string
          company_name: string | null
          country: string
          coupon_code: string | null
          created_at: string
          currency: string
          discount_amount: number
          email: string
          hwid: string | null
          id: string
          ip_address: string | null
          last_stripe_event_at: string | null
          license_sent_at: string | null
          note: string | null
          order_number: string
          original_amount: number | null
          payment_provider: string | null
          payment_reference: string | null
          payment_status: string
          phone: string
          postal_code: string
          product_name: string
          product_slug: string
          quantity: number
          refunded_amount: number
          status: string
          tax_number: string | null
          tier_id: string | null
          tier_label: string | null
          total_price: number
          unit_price: number
          updated_at: string
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          address_line: string
          billing_name: string
          billingo_invoice_id?: number | null
          billingo_invoice_number?: string | null
          checkout_environment?: string | null
          checkout_session_id?: string | null
          checkout_token?: string
          city: string
          company_name?: string | null
          country: string
          coupon_code?: string | null
          created_at?: string
          currency?: string
          discount_amount?: number
          email: string
          hwid?: string | null
          id?: string
          ip_address?: string | null
          last_stripe_event_at?: string | null
          license_sent_at?: string | null
          note?: string | null
          order_number: string
          original_amount?: number | null
          payment_provider?: string | null
          payment_reference?: string | null
          payment_status?: string
          phone: string
          postal_code: string
          product_name: string
          product_slug: string
          quantity?: number
          refunded_amount?: number
          status?: string
          tax_number?: string | null
          tier_id?: string | null
          tier_label?: string | null
          total_price: number
          unit_price: number
          updated_at?: string
          user_agent?: string | null
        }
        Update: {
          address_line?: string
          billing_name?: string
          billingo_invoice_id?: number | null
          billingo_invoice_number?: string | null
          checkout_environment?: string | null
          checkout_session_id?: string | null
          checkout_token?: string
          city?: string
          company_name?: string | null
          country?: string
          coupon_code?: string | null
          created_at?: string
          currency?: string
          discount_amount?: number
          email?: string
          hwid?: string | null
          id?: string
          ip_address?: string | null
          last_stripe_event_at?: string | null
          license_sent_at?: string | null
          note?: string | null
          order_number?: string
          original_amount?: number | null
          payment_provider?: string | null
          payment_reference?: string | null
          payment_status?: string
          phone?: string
          postal_code?: string
          product_name?: string
          product_slug?: string
          quantity?: number
          refunded_amount?: number
          status?: string
          tax_number?: string | null
          tier_id?: string | null
          tier_label?: string | null
          total_price?: number
          unit_price?: number
          updated_at?: string
          user_agent?: string | null
        }
        Relationships: []
      }
      page_views: {
        Row: {
          id: string
          month: number
          page_key: string
          page_type: string
          updated_at: string
          views: number
          year: number
        }
        ComputedFields: never
        Insert: {
          id?: string
          month: number
          page_key: string
          page_type: string
          updated_at?: string
          views?: number
          year: number
        }
        Update: {
          id?: string
          month?: number
          page_key?: string
          page_type?: string
          updated_at?: string
          views?: number
          year?: number
        }
        Relationships: []
      }
      product_category_order: {
        Row: {
          key: string
          sort_order: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          key: string
          sort_order?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          key?: string
          sort_order?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      product_content_overrides: {
        Row: {
          features: string[]
          features_en: string[]
          intro: string[]
          intro_en: string[]
          meta_description: string | null
          meta_description_en: string | null
          meta_title: string | null
          meta_title_en: string | null
          slug: string
          source_file_name: string
          summary: string | null
          summary_en: string | null
          updated_at: string
          updated_by: string | null
          why: string | null
          why_en: string | null
        }
        ComputedFields: never
        Insert: {
          features?: string[]
          features_en?: string[]
          intro?: string[]
          intro_en?: string[]
          meta_description?: string | null
          meta_description_en?: string | null
          meta_title?: string | null
          meta_title_en?: string | null
          slug: string
          source_file_name?: string
          summary?: string | null
          summary_en?: string | null
          updated_at?: string
          updated_by?: string | null
          why?: string | null
          why_en?: string | null
        }
        Update: {
          features?: string[]
          features_en?: string[]
          intro?: string[]
          intro_en?: string[]
          meta_description?: string | null
          meta_description_en?: string | null
          meta_title?: string | null
          meta_title_en?: string | null
          slug?: string
          source_file_name?: string
          summary?: string | null
          summary_en?: string | null
          updated_at?: string
          updated_by?: string | null
          why?: string | null
          why_en?: string | null
        }
        Relationships: []
      }
      product_file_versions: {
        Row: {
          file_name: string
          product_slug: string
          size: number | null
          uploaded_at: string
          uploaded_by: string | null
        }
        ComputedFields: never
        Insert: {
          file_name: string
          product_slug: string
          size?: number | null
          uploaded_at?: string
          uploaded_by?: string | null
        }
        Update: {
          file_name?: string
          product_slug?: string
          size?: number | null
          uploaded_at?: string
          uploaded_by?: string | null
        }
        Relationships: []
      }
      product_name_overrides: {
        Row: {
          name_en: string
          slug: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          name_en: string
          slug: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          name_en?: string
          slug?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      product_placements: {
        Row: {
          category: string
          slug: string
          sort_order: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          category: string
          slug: string
          sort_order?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          category?: string
          slug?: string
          sort_order?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      product_price_overrides: {
        Row: {
          price: number
          slug: string
          stripe_price_id: string | null
          sync_error: string | null
          synced_live_at: string | null
          synced_sandbox_at: string | null
          tier_id: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          price: number
          slug: string
          stripe_price_id?: string | null
          sync_error?: string | null
          synced_live_at?: string | null
          synced_sandbox_at?: string | null
          tier_id: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          price?: number
          slug?: string
          stripe_price_id?: string | null
          sync_error?: string | null
          synced_live_at?: string | null
          synced_sandbox_at?: string | null
          tier_id?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      request_throttles: {
        Row: {
          attempts: number
          key: string
          window_start: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          key: string
          window_start: string
        }
        Update: {
          attempts?: number
          key?: string
          window_start?: string
        }
        Relationships: []
      }
      security_alerts_sent: {
        Row: {
          detail: string | null
          finding_key: string
          finding_type: string
          first_seen_at: string
          id: string
          last_seen_at: string
          resolved_at: string | null
        }
        ComputedFields: never
        Insert: {
          detail?: string | null
          finding_key: string
          finding_type: string
          first_seen_at?: string
          id?: string
          last_seen_at?: string
          resolved_at?: string | null
        }
        Update: {
          detail?: string | null
          finding_key?: string
          finding_type?: string
          first_seen_at?: string
          id?: string
          last_seen_at?: string
          resolved_at?: string | null
        }
        Relationships: []
      }
      security_decisions: {
        Row: {
          decided_at: string
          decided_by: string | null
          decision: string
          detail: string | null
          finding_key: string
          finding_type: string
        }
        ComputedFields: never
        Insert: {
          decided_at?: string
          decided_by?: string | null
          decision: string
          detail?: string | null
          finding_key: string
          finding_type: string
        }
        Update: {
          decided_at?: string
          decided_by?: string | null
          decision?: string
          detail?: string | null
          finding_key?: string
          finding_type?: string
        }
        Relationships: []
      }
      stripe_webhook_events: {
        Row: {
          environment: string
          event_created_at: string | null
          event_id: string
          event_type: string
          order_number: string | null
          outcome: string | null
          processed_at: string
        }
        ComputedFields: never
        Insert: {
          environment?: string
          event_created_at?: string | null
          event_id: string
          event_type: string
          order_number?: string | null
          outcome?: string | null
          processed_at?: string
        }
        Update: {
          environment?: string
          event_created_at?: string | null
          event_id?: string
          event_type?: string
          order_number?: string | null
          outcome?: string | null
          processed_at?: string
        }
        Relationships: []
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
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      consume_request_attempt: {
        Args: { _key: string; _maximum: number; _window_seconds: number }
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      increment_page_view: {
        Args: {
          _month: number
          _page_key: string
          _page_type: string
          _year: number
        }
        Returns: undefined
      }
      monthly_stats_source_totals: {
        Args: { _month: number; _year: number }
        Returns: Json
      }
      security_autofix: {
        Args: { _cron_token?: string; _decisions?: Json }
        Returns: Json
      }
      security_selfcheck: { Args: Record<PropertyKey, never>; Returns: Json }
    }
    Enums: {
      app_role: "admin" | "user"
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
      app_role: ["admin", "user"],
    },
  },
} as const
