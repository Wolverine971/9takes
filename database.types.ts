export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      addresses: {
        Row: {
          address_line_1: string | null
          address_line_2: string | null
          city: string | null
          country: string | null
          created_at: string
          extra_details: Json | null
          id: number
          latitude: number | null
          longitude: number | null
          name: string | null
          postal_code: string | null
          state: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          address_line_1?: string | null
          address_line_2?: string | null
          city?: string | null
          country?: string | null
          created_at?: string
          extra_details?: Json | null
          id?: number
          latitude?: number | null
          longitude?: number | null
          name?: string | null
          postal_code?: string | null
          state?: string | null
          updated_at?: string | null
        }
        Update: {
          address_line_1?: string | null
          address_line_2?: string | null
          city?: string | null
          country?: string | null
          created_at?: string
          extra_details?: Json | null
          id?: number
          latitude?: number | null
          longitude?: number | null
          name?: string | null
          postal_code?: string | null
          state?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      admin_settings: {
        Row: {
          created_at: string
          id: number
          type: string | null
          value: boolean | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: number
          type?: string | null
          value?: boolean | null
        }
        Update: {
          created_at?: string
          id?: number
          type?: string | null
          value?: boolean | null
        }
        Relationships: []
      }
      api_rate_limit_events: {
        Row: {
          bucket: string
          created_at: string
          id: string
          subject_hash: string
        }
        ComputedFields: never
        Insert: {
          bucket: string
          created_at?: string
          id?: string
          subject_hash: string
        }
        Update: {
          bucket?: string
          created_at?: string
          id?: string
          subject_hash?: string
        }
        Relationships: []
      }
      app_error_events: {
        Row: {
          context: NonNullable<Json>
          created_at: string
          error_message: string | null
          error_name: string | null
          id: number
          level: string
          message: string
          method: string | null
          request_id: string | null
          route: string | null
          source: string
          stack: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          context?: NonNullable<Json>
          created_at?: string
          error_message?: string | null
          error_name?: string | null
          id?: number
          level: string
          message: string
          method?: string | null
          request_id?: string | null
          route?: string | null
          source?: string
          stack?: string | null
          user_id?: string | null
        }
        Update: {
          context?: NonNullable<Json>
          created_at?: string
          error_message?: string | null
          error_name?: string | null
          id?: number
          level?: string
          message?: string
          method?: string | null
          request_id?: string | null
          route?: string | null
          source?: string
          stack?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      auth_security_events: {
        Row: {
          context: NonNullable<Json>
          created_at: string
          flow: string
          id: string
          identifier_hash: string | null
          ip_hash: string
          outcome: string
        }
        ComputedFields: never
        Insert: {
          context?: NonNullable<Json>
          created_at?: string
          flow: string
          id?: string
          identifier_hash?: string | null
          ip_hash: string
          outcome: string
        }
        Update: {
          context?: NonNullable<Json>
          created_at?: string
          flow?: string
          id?: string
          identifier_hash?: string | null
          ip_hash?: string
          outcome?: string
        }
        Relationships: []
      }
      blog_comments: {
        Row: {
          author_id: string | null
          blog_link: string | null
          blog_type: string | null
          comment: string | null
          created_at: string
          fingerprint: string | null
          id: number
          ip: string | null
        }
        ComputedFields: never
        Insert: {
          author_id?: string | null
          blog_link?: string | null
          blog_type?: string | null
          comment?: string | null
          created_at?: string
          fingerprint?: string | null
          id?: number
          ip?: string | null
        }
        Update: {
          author_id?: string | null
          blog_link?: string | null
          blog_type?: string | null
          comment?: string | null
          created_at?: string
          fingerprint?: string | null
          id?: number
          ip?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "blog_comments_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "blog_comments_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "blog_comments_fingerprint_fkey"
            columns: ["fingerprint"]
            isOneToOne: false
            referencedRelation: "visitors"
            referencedColumns: ["fingerprint"]
          }
        ]
      }
      blogs_content: {
        Row: {
          author: string | null
          blog: boolean | null
          category: string | null
          changefreq: string | null
          content: string | null
          content_hash: string | null
          created_at: string | null
          date: string | null
          description: string | null
          enneagram: number | null
          headings: string[] | null
          id: number
          indexed_at: string | null
          lastmod: string | null
          loc: string | null
          path: string | null
          pic: string | null
          priority: string | null
          published: boolean | null
          search_vector: unknown
          slug: string
          tags: string[] | null
          title: string
          type: string[] | null
          updated_at: string | null
          url: string | null
        }
        ComputedFields: never
        Insert: {
          author?: string | null
          blog?: boolean | null
          category?: string | null
          changefreq?: string | null
          content?: string | null
          content_hash?: string | null
          created_at?: string | null
          date?: string | null
          description?: string | null
          enneagram?: number | null
          headings?: string[] | null
          id?: number
          indexed_at?: string | null
          lastmod?: string | null
          loc?: string | null
          path?: string | null
          pic?: string | null
          priority?: string | null
          published?: boolean | null
          search_vector?: unknown
          slug: string
          tags?: string[] | null
          title: string
          type?: string[] | null
          updated_at?: string | null
          url?: string | null
        }
        Update: {
          author?: string | null
          blog?: boolean | null
          category?: string | null
          changefreq?: string | null
          content?: string | null
          content_hash?: string | null
          created_at?: string | null
          date?: string | null
          description?: string | null
          enneagram?: number | null
          headings?: string[] | null
          id?: number
          indexed_at?: string | null
          lastmod?: string | null
          loc?: string | null
          path?: string | null
          pic?: string | null
          priority?: string | null
          published?: boolean | null
          search_vector?: unknown
          slug?: string
          tags?: string[] | null
          title?: string
          type?: string[] | null
          updated_at?: string | null
          url?: string | null
        }
        Relationships: []
      }
      blogs_famous_people: {
        Row: {
          author: string | null
          birth_date: string | null
          birth_place: string | null
          category: string | null
          changefreq: string | null
          chorus_question: string | null
          chorus_question_url: string | null
          citations: string[] | null
          content: string | null
          content_quality: Json | null
          created_at: string
          date: string | null
          description: string | null
          enneagram: string | null
          faqs: Json | null
          first_published_at: string | null
          id: number
          imdb_id: string | null
          instagram: string | null
          jsonld_snippet: Json | null
          keywords: string[] | null
          knows_about: string[] | null
          lastmod: string | null
          loc: string | null
          meta_title: string | null
          nationality: string | null
          occupation: string[] | null
          person: string | null
          persona_title: string | null
          priority: string | null
          published: boolean | null
          published_at: string | null
          same_as: string[] | null
          search_vector: unknown
          suggestions: Json | null
          tags: string[] | null
          tiktok: string | null
          title: string | null
          twitter: string | null
          type: Json | null
          wikidata_qid: string | null
          wikipedia: string | null
        }
        ComputedFields: never
        Insert: {
          author?: string | null
          birth_date?: string | null
          birth_place?: string | null
          category?: string | null
          changefreq?: string | null
          chorus_question?: string | null
          chorus_question_url?: string | null
          citations?: string[] | null
          content?: string | null
          content_quality?: Json | null
          created_at?: string
          date?: string | null
          description?: string | null
          enneagram?: string | null
          faqs?: Json | null
          first_published_at?: string | null
          id?: number
          imdb_id?: string | null
          instagram?: string | null
          jsonld_snippet?: Json | null
          keywords?: string[] | null
          knows_about?: string[] | null
          lastmod?: string | null
          loc?: string | null
          meta_title?: string | null
          nationality?: string | null
          occupation?: string[] | null
          person?: string | null
          persona_title?: string | null
          priority?: string | null
          published?: boolean | null
          published_at?: string | null
          same_as?: string[] | null
          search_vector?: unknown
          suggestions?: Json | null
          tags?: string[] | null
          tiktok?: string | null
          title?: string | null
          twitter?: string | null
          type?: Json | null
          wikidata_qid?: string | null
          wikipedia?: string | null
        }
        Update: {
          author?: string | null
          birth_date?: string | null
          birth_place?: string | null
          category?: string | null
          changefreq?: string | null
          chorus_question?: string | null
          chorus_question_url?: string | null
          citations?: string[] | null
          content?: string | null
          content_quality?: Json | null
          created_at?: string
          date?: string | null
          description?: string | null
          enneagram?: string | null
          faqs?: Json | null
          first_published_at?: string | null
          id?: number
          imdb_id?: string | null
          instagram?: string | null
          jsonld_snippet?: Json | null
          keywords?: string[] | null
          knows_about?: string[] | null
          lastmod?: string | null
          loc?: string | null
          meta_title?: string | null
          nationality?: string | null
          occupation?: string[] | null
          person?: string | null
          persona_title?: string | null
          priority?: string | null
          published?: boolean | null
          published_at?: string | null
          same_as?: string[] | null
          search_vector?: unknown
          suggestions?: Json | null
          tags?: string[] | null
          tiktok?: string | null
          title?: string | null
          twitter?: string | null
          type?: Json | null
          wikidata_qid?: string | null
          wikipedia?: string | null
        }
        Relationships: []
      }
      blogs_famous_people_history: {
        Row: {
          changed_at: string | null
          changed_by: string | null
          famous_people_id: number
          id: number
          new_content: string | null
          old_content: string | null
        }
        ComputedFields: never
        Insert: {
          changed_at?: string | null
          changed_by?: string | null
          famous_people_id: number
          id?: number
          new_content?: string | null
          old_content?: string | null
        }
        Update: {
          changed_at?: string | null
          changed_by?: string | null
          famous_people_id?: number
          id?: number
          new_content?: string | null
          old_content?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "blogs_famous_people_history_famous_people_id_fkey"
            columns: ["famous_people_id"]
            isOneToOne: false
            referencedRelation: "blogs_famous_people"
            referencedColumns: ["id"]
          }
        ]
      }
      campaigns: {
        Row: {
          campaign_hashtags: string | null
          campaign_promotion_accounts: string | null
          color: string
          created_at: string
          description: string | null
          end_date: string
          id: string
          name: string
          start_date: string
          target_audience: string | null
          target_hashtags: string | null
          themes_and_topics: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          campaign_hashtags?: string | null
          campaign_promotion_accounts?: string | null
          color: string
          created_at?: string
          description?: string | null
          end_date: string
          id?: string
          name: string
          start_date: string
          target_audience?: string | null
          target_hashtags?: string | null
          themes_and_topics?: string | null
          updated_at?: string
        }
        Update: {
          campaign_hashtags?: string | null
          campaign_promotion_accounts?: string | null
          color?: string
          created_at?: string
          description?: string | null
          end_date?: string
          id?: string
          name?: string
          start_date?: string
          target_audience?: string | null
          target_hashtags?: string | null
          themes_and_topics?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      coaching_waitlist: {
        Row: {
          created_at: string | null
          details_sent_at: string | null
          email: string
          enneagram_type: string | null
          flagged_at: string | null
          flagged_reason: string | null
          id: string
          name: string
          session_goal: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          details_sent_at?: string | null
          email: string
          enneagram_type?: string | null
          flagged_at?: string | null
          flagged_reason?: string | null
          id?: string
          name: string
          session_goal?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          details_sent_at?: string | null
          email?: string
          enneagram_type?: string | null
          flagged_at?: string | null
          flagged_reason?: string | null
          id?: string
          name?: string
          session_goal?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      coaching_waitlist_campaigns: {
        Row: {
          campaign_description: string | null
          campaign_name: string
          created_at: string | null
          end_date: string | null
          id: string
          start_date: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          campaign_description?: string | null
          campaign_name: string
          created_at?: string | null
          end_date?: string | null
          id?: string
          start_date?: string | null
          updated_at?: string | null
        }
        Update: {
          campaign_description?: string | null
          campaign_name?: string
          created_at?: string | null
          end_date?: string | null
          id?: string
          start_date?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      coaching_waitlist_metadata: {
        Row: {
          created_at: string | null
          id: string
          ip_address: string | null
          source: string | null
          user_agent: string | null
          utm_campaign: string | null
          utm_content: string | null
          utm_medium: string | null
          waitlist_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          ip_address?: string | null
          source?: string | null
          user_agent?: string | null
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          waitlist_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          ip_address?: string | null
          source?: string | null
          user_agent?: string | null
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          waitlist_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "coaching_waitlist_metadata_waitlist_id_fkey"
            columns: ["waitlist_id"]
            isOneToOne: false
            referencedRelation: "coaching_waitlist"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coaching_waitlist_metadata_waitlist_id_fkey"
            columns: ["waitlist_id"]
            isOneToOne: false
            referencedRelation: "coaching_waitlist_view"
            referencedColumns: ["id"]
          }
        ]
      }
      comment_like: {
        Row: {
          comment_id: number | null
          created_at: string | null
          id: number
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          comment_id?: number | null
          created_at?: string | null
          id?: number
          user_id?: string | null
        }
        Update: {
          comment_id?: number | null
          created_at?: string | null
          id?: number
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "comment_like_comment_id_fkey"
            columns: ["comment_id"]
            isOneToOne: false
            referencedRelation: "comments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comment_like_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comment_like_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      comment_like_demo: {
        Row: {
          comment_id: number | null
          created_at: string | null
          id: number
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          comment_id?: number | null
          created_at?: string | null
          id?: number
          user_id?: string | null
        }
        Update: {
          comment_id?: number | null
          created_at?: string | null
          id?: number
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "comment_like_demo_comment_id_fkey"
            columns: ["comment_id"]
            isOneToOne: false
            referencedRelation: "comments_demo"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comment_like_demo_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles_demo"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comment_like_demo_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles_demo"
            referencedColumns: ["id"]
          }
        ]
      }
      comment_reply_subscriptions: {
        Row: {
          comment_id: number
          consent_at: string
          consent_source: string
          created_at: string
          fingerprint: string
          id: number
          last_notification_at: string | null
          management_token: string
          normalized_email: string
          notification_count: number
          question_id: number
          unsubscribed_at: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          comment_id: number
          consent_at?: string
          consent_source?: string
          created_at?: string
          fingerprint: string
          id?: number
          last_notification_at?: string | null
          management_token?: string
          normalized_email: string
          notification_count?: number
          question_id: number
          unsubscribed_at?: string | null
          updated_at?: string
        }
        Update: {
          comment_id?: number
          consent_at?: string
          consent_source?: string
          created_at?: string
          fingerprint?: string
          id?: number
          last_notification_at?: string | null
          management_token?: string
          normalized_email?: string
          notification_count?: number
          question_id?: number
          unsubscribed_at?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "comment_reply_subscriptions_comment_id_fkey"
            columns: ["comment_id"]
            isOneToOne: false
            referencedRelation: "comments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comment_reply_subscriptions_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          }
        ]
      }
      comment_view_reset_audit: {
        Row: {
          actor_id: string
          created_at: string
          id: number
          previous_view_count: number
          question_id: number
          reset_take_count: number
        }
        ComputedFields: never
        Insert: {
          actor_id: string
          created_at?: string
          id?: never
          previous_view_count: number
          question_id: number
          reset_take_count: number
        }
        Update: {
          actor_id?: string
          created_at?: string
          id?: never
          previous_view_count?: number
          question_id?: number
          reset_take_count?: number
        }
        Relationships: []
      }
      comments: {
        Row: {
          author_id: string | null
          comment: string | null
          comment_count: number | null
          created_at: string | null
          es_id: string | null
          fingerprint: string | null
          id: number
          ip: string | null
          like_count: number | null
          modified_at: string | null
          parent_id: number | null
          parent_type: string | null
          removed: boolean
          removed_at: string | null
          view_count: number
        }
        ComputedFields: never
        Insert: {
          author_id?: string | null
          comment?: string | null
          comment_count?: number | null
          created_at?: string | null
          es_id?: string | null
          fingerprint?: string | null
          id?: number
          ip?: string | null
          like_count?: number | null
          modified_at?: string | null
          parent_id?: number | null
          parent_type?: string | null
          removed?: boolean
          removed_at?: string | null
          view_count?: number
        }
        Update: {
          author_id?: string | null
          comment?: string | null
          comment_count?: number | null
          created_at?: string | null
          es_id?: string | null
          fingerprint?: string | null
          id?: number
          ip?: string | null
          like_count?: number | null
          modified_at?: string | null
          parent_id?: number | null
          parent_type?: string | null
          removed?: boolean
          removed_at?: string | null
          view_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "comments_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comments_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      comments_ai: {
        Row: {
          comment: string | null
          created_at: string
          enneagram_type: string | null
          id: number
          question_id: number | null
        }
        ComputedFields: never
        Insert: {
          comment?: string | null
          created_at?: string
          enneagram_type?: string | null
          id?: number
          question_id?: number | null
        }
        Update: {
          comment?: string | null
          created_at?: string
          enneagram_type?: string | null
          id?: number
          question_id?: number | null
        }
        Relationships: []
      }
      comments_ai_demo: {
        Row: {
          comment: string | null
          created_at: string
          enneagram_type: string | null
          id: number
          question_id: number | null
        }
        ComputedFields: never
        Insert: {
          comment?: string | null
          created_at?: string
          enneagram_type?: string | null
          id?: number
          question_id?: number | null
        }
        Update: {
          comment?: string | null
          created_at?: string
          enneagram_type?: string | null
          id?: number
          question_id?: number | null
        }
        Relationships: []
      }
      comments_demo: {
        Row: {
          author_id: string | null
          comment: string | null
          comment_count: number | null
          created_at: string | null
          es_id: string | null
          fingerprint: string | null
          id: number
          ip: string | null
          like_count: number | null
          modified_at: string | null
          parent_id: number | null
          parent_type: string | null
          removed: boolean
          removed_at: string | null
        }
        ComputedFields: never
        Insert: {
          author_id?: string | null
          comment?: string | null
          comment_count?: number | null
          created_at?: string | null
          es_id?: string | null
          fingerprint?: string | null
          id?: number
          ip?: string | null
          like_count?: number | null
          modified_at?: string | null
          parent_id?: number | null
          parent_type?: string | null
          removed?: boolean
          removed_at?: string | null
        }
        Update: {
          author_id?: string | null
          comment?: string | null
          comment_count?: number | null
          created_at?: string | null
          es_id?: string | null
          fingerprint?: string | null
          id?: number
          ip?: string | null
          like_count?: number | null
          modified_at?: string | null
          parent_id?: number | null
          parent_type?: string | null
          removed?: boolean
          removed_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "comments_demo_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles_demo"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comments_demo_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "public_profiles_demo"
            referencedColumns: ["id"]
          }
        ]
      }
      consulting_client_notes: {
        Row: {
          client_id: string | null
          content: string
          created_at: string | null
          id: string
          is_flagged: boolean | null
          is_private: boolean | null
          note_type: string | null
          session_id: string | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          client_id?: string | null
          content: string
          created_at?: string | null
          id?: string
          is_flagged?: boolean | null
          is_private?: boolean | null
          note_type?: string | null
          session_id?: string | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          client_id?: string | null
          content?: string
          created_at?: string | null
          id?: string
          is_flagged?: boolean | null
          is_private?: boolean | null
          note_type?: string | null
          session_id?: string | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "consulting_client_notes_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "consulting_clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "consulting_client_notes_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "consulting_clients_overview"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "consulting_client_notes_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "consulting_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "consulting_client_notes_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "consulting_upcoming_sessions"
            referencedColumns: ["id"]
          }
        ]
      }
      consulting_clients: {
        Row: {
          created_at: string | null
          email: string
          enneagram_confirmed: boolean | null
          enneagram_type: number | null
          enneagram_wing: number | null
          first_session_at: string | null
          id: string
          initial_goal: string | null
          instinctual_variant: string | null
          last_session_at: string | null
          lifetime_value: number | null
          name: string
          notes: string | null
          phone: string | null
          referral_source: string | null
          source: string | null
          status: string | null
          tritype: string | null
          trust_layer: string | null
          updated_at: string | null
          waitlist_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          email: string
          enneagram_confirmed?: boolean | null
          enneagram_type?: number | null
          enneagram_wing?: number | null
          first_session_at?: string | null
          id?: string
          initial_goal?: string | null
          instinctual_variant?: string | null
          last_session_at?: string | null
          lifetime_value?: number | null
          name: string
          notes?: string | null
          phone?: string | null
          referral_source?: string | null
          source?: string | null
          status?: string | null
          tritype?: string | null
          trust_layer?: string | null
          updated_at?: string | null
          waitlist_id?: string | null
        }
        Update: {
          created_at?: string | null
          email?: string
          enneagram_confirmed?: boolean | null
          enneagram_type?: number | null
          enneagram_wing?: number | null
          first_session_at?: string | null
          id?: string
          initial_goal?: string | null
          instinctual_variant?: string | null
          last_session_at?: string | null
          lifetime_value?: number | null
          name?: string
          notes?: string | null
          phone?: string | null
          referral_source?: string | null
          source?: string | null
          status?: string | null
          tritype?: string | null
          trust_layer?: string | null
          updated_at?: string | null
          waitlist_id?: string | null
        }
        Relationships: []
      }
      consulting_deliverables: {
        Row: {
          client_id: string | null
          content: string | null
          created_at: string | null
          deliverable_type: string | null
          description: string | null
          id: string
          sent_at: string | null
          session_id: string | null
          status: string | null
          title: string
          updated_at: string | null
          viewed_at: string | null
        }
        ComputedFields: never
        Insert: {
          client_id?: string | null
          content?: string | null
          created_at?: string | null
          deliverable_type?: string | null
          description?: string | null
          id?: string
          sent_at?: string | null
          session_id?: string | null
          status?: string | null
          title: string
          updated_at?: string | null
          viewed_at?: string | null
        }
        Update: {
          client_id?: string | null
          content?: string | null
          created_at?: string | null
          deliverable_type?: string | null
          description?: string | null
          id?: string
          sent_at?: string | null
          session_id?: string | null
          status?: string | null
          title?: string
          updated_at?: string | null
          viewed_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "consulting_deliverables_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "consulting_clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "consulting_deliverables_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "consulting_clients_overview"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "consulting_deliverables_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "consulting_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "consulting_deliverables_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "consulting_upcoming_sessions"
            referencedColumns: ["id"]
          }
        ]
      }
      consulting_intake_forms: {
        Row: {
          age_range: string | null
          childhood_message: string | null
          client_id: string | null
          comfort_response: string | null
          communication_style: string | null
          completed_at: string | null
          conflict_style: string | null
          core_desire: string | null
          core_fear: string | null
          created_at: string | null
          current_challenges: string | null
          desired_outcome: string | null
          emotion_expression: string | null
          how_heard_about_us: string | null
          id: string
          living_situation: string | null
          long_term_goals: string | null
          occupation: string | null
          preferred_session_time: string | null
          previous_attempts: string | null
          primary_emotion: string | null
          relationship_patterns: string | null
          relationship_status: string | null
          reviewed_at: string | null
          sent_at: string | null
          short_term_goals: string | null
          specific_scenarios: string | null
          status: string | null
          stress_response: string | null
          suspected_type: number | null
          timezone: string | null
          updated_at: string | null
          urgency_level: string | null
          why_this_type: string | null
        }
        ComputedFields: never
        Insert: {
          age_range?: string | null
          childhood_message?: string | null
          client_id?: string | null
          comfort_response?: string | null
          communication_style?: string | null
          completed_at?: string | null
          conflict_style?: string | null
          core_desire?: string | null
          core_fear?: string | null
          created_at?: string | null
          current_challenges?: string | null
          desired_outcome?: string | null
          emotion_expression?: string | null
          how_heard_about_us?: string | null
          id?: string
          living_situation?: string | null
          long_term_goals?: string | null
          occupation?: string | null
          preferred_session_time?: string | null
          previous_attempts?: string | null
          primary_emotion?: string | null
          relationship_patterns?: string | null
          relationship_status?: string | null
          reviewed_at?: string | null
          sent_at?: string | null
          short_term_goals?: string | null
          specific_scenarios?: string | null
          status?: string | null
          stress_response?: string | null
          suspected_type?: number | null
          timezone?: string | null
          updated_at?: string | null
          urgency_level?: string | null
          why_this_type?: string | null
        }
        Update: {
          age_range?: string | null
          childhood_message?: string | null
          client_id?: string | null
          comfort_response?: string | null
          communication_style?: string | null
          completed_at?: string | null
          conflict_style?: string | null
          core_desire?: string | null
          core_fear?: string | null
          created_at?: string | null
          current_challenges?: string | null
          desired_outcome?: string | null
          emotion_expression?: string | null
          how_heard_about_us?: string | null
          id?: string
          living_situation?: string | null
          long_term_goals?: string | null
          occupation?: string | null
          preferred_session_time?: string | null
          previous_attempts?: string | null
          primary_emotion?: string | null
          relationship_patterns?: string | null
          relationship_status?: string | null
          reviewed_at?: string | null
          sent_at?: string | null
          short_term_goals?: string | null
          specific_scenarios?: string | null
          status?: string | null
          stress_response?: string | null
          suspected_type?: number | null
          timezone?: string | null
          updated_at?: string | null
          urgency_level?: string | null
          why_this_type?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "consulting_intake_forms_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "consulting_clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "consulting_intake_forms_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "consulting_clients_overview"
            referencedColumns: ["id"]
          }
        ]
      }
      consulting_resources: {
        Row: {
          category: string
          content: string
          created_at: string | null
          description: string | null
          id: string
          is_pinned: boolean | null
          related_blog_slug: string | null
          slug: string
          sort_order: number | null
          title: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category: string
          content: string
          created_at?: string | null
          description?: string | null
          id?: string
          is_pinned?: boolean | null
          related_blog_slug?: string | null
          slug: string
          sort_order?: number | null
          title: string
          updated_at?: string | null
        }
        Update: {
          category?: string
          content?: string
          created_at?: string | null
          description?: string | null
          id?: string
          is_pinned?: boolean | null
          related_blog_slug?: string | null
          slug?: string
          sort_order?: number | null
          title?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      consulting_sessions: {
        Row: {
          action_items: string | null
          agenda: string | null
          client_id: string | null
          created_at: string | null
          duration_minutes: number | null
          ended_at: string | null
          follow_up_needed: boolean | null
          follow_up_notes: string | null
          growth_indicators: string | null
          id: string
          key_insights: string | null
          meeting_link: string | null
          next_session_focus: string | null
          observed_patterns: string | null
          paid: boolean | null
          payment_date: string | null
          pre_session_notes: string | null
          price: number | null
          recording_link: string | null
          scheduled_at: string | null
          session_notes: string | null
          session_number: number
          session_type: string | null
          started_at: string | null
          status: string | null
          stress_indicators: string | null
          trust_layer_end: string | null
          trust_layer_start: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          action_items?: string | null
          agenda?: string | null
          client_id?: string | null
          created_at?: string | null
          duration_minutes?: number | null
          ended_at?: string | null
          follow_up_needed?: boolean | null
          follow_up_notes?: string | null
          growth_indicators?: string | null
          id?: string
          key_insights?: string | null
          meeting_link?: string | null
          next_session_focus?: string | null
          observed_patterns?: string | null
          paid?: boolean | null
          payment_date?: string | null
          pre_session_notes?: string | null
          price?: number | null
          recording_link?: string | null
          scheduled_at?: string | null
          session_notes?: string | null
          session_number?: number
          session_type?: string | null
          started_at?: string | null
          status?: string | null
          stress_indicators?: string | null
          trust_layer_end?: string | null
          trust_layer_start?: string | null
          updated_at?: string | null
        }
        Update: {
          action_items?: string | null
          agenda?: string | null
          client_id?: string | null
          created_at?: string | null
          duration_minutes?: number | null
          ended_at?: string | null
          follow_up_needed?: boolean | null
          follow_up_notes?: string | null
          growth_indicators?: string | null
          id?: string
          key_insights?: string | null
          meeting_link?: string | null
          next_session_focus?: string | null
          observed_patterns?: string | null
          paid?: boolean | null
          payment_date?: string | null
          pre_session_notes?: string | null
          price?: number | null
          recording_link?: string | null
          scheduled_at?: string | null
          session_notes?: string | null
          session_number?: number
          session_type?: string | null
          started_at?: string | null
          status?: string | null
          stress_indicators?: string | null
          trust_layer_end?: string | null
          trust_layer_start?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "consulting_sessions_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "consulting_clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "consulting_sessions_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "consulting_clients_overview"
            referencedColumns: ["id"]
          }
        ]
      }
      consulting_templates: {
        Row: {
          content: string
          created_at: string | null
          description: string | null
          enneagram_type: number | null
          id: string
          is_active: boolean | null
          name: string
          template_type: string
          updated_at: string | null
          usage_count: number | null
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string | null
          description?: string | null
          enneagram_type?: number | null
          id?: string
          is_active?: boolean | null
          name: string
          template_type: string
          updated_at?: string | null
          usage_count?: number | null
        }
        Update: {
          content?: string
          created_at?: string | null
          description?: string | null
          enneagram_type?: number | null
          id?: string
          is_active?: boolean | null
          name?: string
          template_type?: string
          updated_at?: string | null
          usage_count?: number | null
        }
        Relationships: []
      }
      content: {
        Row: {
          campaign_id: string | null
          content_hashtags: string | null
          content_promotion_accounts: string | null
          content_text: string
          content_themes: string | null
          created_at: string
          id: string
          platform: string
          scheduled_date: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          campaign_id?: string | null
          content_hashtags?: string | null
          content_promotion_accounts?: string | null
          content_text: string
          content_themes?: string | null
          created_at?: string
          id?: string
          platform: string
          scheduled_date: string
          status?: string
          updated_at?: string
        }
        Update: {
          campaign_id?: string | null
          content_hashtags?: string | null
          content_promotion_accounts?: string | null
          content_text?: string
          content_themes?: string | null
          created_at?: string
          id?: string
          platform?: string
          scheduled_date?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "content_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          }
        ]
      }
      content_access_events: {
        Row: {
          actor_key: string
          actor_name: string
          actor_type: string
          created_at: string
          id: number
          path: string
          request_kind: string
          requested_at: string
        }
        ComputedFields: never
        Insert: {
          actor_key: string
          actor_name: string
          actor_type: string
          created_at?: string
          id?: number
          path: string
          request_kind: string
          requested_at?: string
        }
        Update: {
          actor_key?: string
          actor_name?: string
          actor_type?: string
          created_at?: string
          id?: number
          path?: string
          request_kind?: string
          requested_at?: string
        }
        Relationships: []
      }
      content_analytics_daily: {
        Row: {
          anonymous_visits: number
          authenticated_visits: number
          avg_engaged_ms: number
          avg_scroll_pct: number
          bounce_rate: number
          bounce_visits: number
          content_slug: string
          content_type: string
          created_at: string
          days_since_publish: number | null
          engaged_ms_total: number
          first_view_at: string | null
          id: number
          last_view_at: string | null
          median_engaged_ms: number
          metric_date: string
          path: string
          path_group: string
          published_at: string | null
          referrer_breakdown: NonNullable<Json>
          source_breakdown: NonNullable<Json>
          unique_visitors: number
          updated_at: string
          visits: number
        }
        ComputedFields: never
        Insert: {
          anonymous_visits?: number
          authenticated_visits?: number
          avg_engaged_ms?: number
          avg_scroll_pct?: number
          bounce_rate?: number
          bounce_visits?: number
          content_slug: string
          content_type: string
          created_at?: string
          days_since_publish?: number | null
          engaged_ms_total?: number
          first_view_at?: string | null
          id?: number
          last_view_at?: string | null
          median_engaged_ms?: number
          metric_date: string
          path: string
          path_group?: string
          published_at?: string | null
          referrer_breakdown?: NonNullable<Json>
          source_breakdown?: NonNullable<Json>
          unique_visitors?: number
          updated_at?: string
          visits?: number
        }
        Update: {
          anonymous_visits?: number
          authenticated_visits?: number
          avg_engaged_ms?: number
          avg_scroll_pct?: number
          bounce_rate?: number
          bounce_visits?: number
          content_slug?: string
          content_type?: string
          created_at?: string
          days_since_publish?: number | null
          engaged_ms_total?: number
          first_view_at?: string | null
          id?: number
          last_view_at?: string | null
          median_engaged_ms?: number
          metric_date?: string
          path?: string
          path_group?: string
          published_at?: string | null
          referrer_breakdown?: NonNullable<Json>
          source_breakdown?: NonNullable<Json>
          unique_visitors?: number
          updated_at?: string
          visits?: number
        }
        Relationships: []
      }
      content_community: {
        Row: {
          author: string | null
          created_at: string
          date: string | null
          description: string | null
          id: number
          lastmod: string | null
          loc: string | null
          published: boolean | null
          stageName: string | null
          title: string | null
          type: string | null
        }
        ComputedFields: never
        Insert: {
          author?: string | null
          created_at?: string
          date?: string | null
          description?: string | null
          id?: number
          lastmod?: string | null
          loc?: string | null
          published?: boolean | null
          stageName?: string | null
          title?: string | null
          type?: string | null
        }
        Update: {
          author?: string | null
          created_at?: string
          date?: string | null
          description?: string | null
          id?: number
          lastmod?: string | null
          loc?: string | null
          published?: boolean | null
          stageName?: string | null
          title?: string | null
          type?: string | null
        }
        Relationships: []
      }
      content_enneagram: {
        Row: {
          author: string | null
          created_at: string
          date: string | null
          description: string | null
          id: number
          lastmod: string | null
          loc: string | null
          published: boolean | null
          stageName: string | null
          title: string | null
          type: string | null
        }
        ComputedFields: never
        Insert: {
          author?: string | null
          created_at?: string
          date?: string | null
          description?: string | null
          id?: number
          lastmod?: string | null
          loc?: string | null
          published?: boolean | null
          stageName?: string | null
          title?: string | null
          type?: string | null
        }
        Update: {
          author?: string | null
          created_at?: string
          date?: string | null
          description?: string | null
          id?: number
          lastmod?: string | null
          loc?: string | null
          published?: boolean | null
          stageName?: string | null
          title?: string | null
          type?: string | null
        }
        Relationships: []
      }
      content_guides: {
        Row: {
          author: string | null
          created_at: string
          date: string | null
          description: string | null
          id: number
          lastmod: string | null
          loc: string | null
          published: boolean | null
          stageName: string | null
          title: string | null
          type: string | null
        }
        ComputedFields: never
        Insert: {
          author?: string | null
          created_at?: string
          date?: string | null
          description?: string | null
          id?: number
          lastmod?: string | null
          loc?: string | null
          published?: boolean | null
          stageName?: string | null
          title?: string | null
          type?: string | null
        }
        Update: {
          author?: string | null
          created_at?: string
          date?: string | null
          description?: string | null
          id?: number
          lastmod?: string | null
          loc?: string | null
          published?: boolean | null
          stageName?: string | null
          title?: string | null
          type?: string | null
        }
        Relationships: []
      }
      content_people: {
        Row: {
          author: string | null
          created_at: string
          date: string | null
          description: string | null
          id: number
          lastmod: string | null
          loc: string | null
          published: boolean | null
          stageName: string | null
          title: string | null
          type: string | null
        }
        ComputedFields: never
        Insert: {
          author?: string | null
          created_at?: string
          date?: string | null
          description?: string | null
          id?: number
          lastmod?: string | null
          loc?: string | null
          published?: boolean | null
          stageName?: string | null
          title?: string | null
          type?: string | null
        }
        Update: {
          author?: string | null
          created_at?: string
          date?: string | null
          description?: string | null
          id?: number
          lastmod?: string | null
          loc?: string | null
          published?: boolean | null
          stageName?: string | null
          title?: string | null
          type?: string | null
        }
        Relationships: []
      }
      content_release_events: {
        Row: {
          content_slug: string
          content_type: string
          created_at: string
          event_at: string
          event_type: string
          id: number
          metadata: NonNullable<Json>
          path: string | null
          source: string | null
        }
        ComputedFields: never
        Insert: {
          content_slug: string
          content_type: string
          created_at?: string
          event_at?: string
          event_type: string
          id?: number
          metadata?: NonNullable<Json>
          path?: string | null
          source?: string | null
        }
        Update: {
          content_slug?: string
          content_type?: string
          created_at?: string
          event_at?: string
          event_type?: string
          id?: number
          metadata?: NonNullable<Json>
          path?: string | null
          source?: string | null
        }
        Relationships: []
      }
      cta_experiment_events: {
        Row: {
          created_at: string
          event: string
          experiment: string
          fingerprint: string | null
          id: number
          path: string | null
          placement: string | null
          surface: string | null
          variant: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event: string
          experiment: string
          fingerprint?: string | null
          id?: never
          path?: string | null
          placement?: string | null
          surface?: string | null
          variant: string
        }
        Update: {
          created_at?: string
          event?: string
          experiment?: string
          fingerprint?: string | null
          id?: never
          path?: string | null
          placement?: string | null
          surface?: string | null
          variant?: string
        }
        Relationships: []
      }
      daily_visitor_cohorts: {
        Row: {
          acquisition_source: string
          cohort_date: string
          cohort_size: number
          commented_d0: number
          commented_within_d7: number
          engaged_d0: number
          engaged_ms_total_within_d7: number
          engaged_within_d7: number
          entry_surface: string
          refreshed_at: string
          registered_d0: number
          registered_within_d7: number
          retained_d1: number
          retained_d14: number
          retained_d3: number
          retained_d30: number
          retained_d7: number
          signed_up_d0: number
          signed_up_within_d7: number
        }
        ComputedFields: never
        Insert: {
          acquisition_source: string
          cohort_date: string
          cohort_size?: number
          commented_d0?: number
          commented_within_d7?: number
          engaged_d0?: number
          engaged_ms_total_within_d7?: number
          engaged_within_d7?: number
          entry_surface: string
          refreshed_at?: string
          registered_d0?: number
          registered_within_d7?: number
          retained_d1?: number
          retained_d14?: number
          retained_d3?: number
          retained_d30?: number
          retained_d7?: number
          signed_up_d0?: number
          signed_up_within_d7?: number
        }
        Update: {
          acquisition_source?: string
          cohort_date?: string
          cohort_size?: number
          commented_d0?: number
          commented_within_d7?: number
          engaged_d0?: number
          engaged_ms_total_within_d7?: number
          engaged_within_d7?: number
          entry_surface?: string
          refreshed_at?: string
          registered_d0?: number
          registered_within_d7?: number
          retained_d1?: number
          retained_d14?: number
          retained_d3?: number
          retained_d30?: number
          retained_d7?: number
          signed_up_d0?: number
          signed_up_within_d7?: number
        }
        Relationships: []
      }
      email_campaigns: {
        Row: {
          created_at: string | null
          created_by: string | null
          description: string | null
          id: string
          name: string
          status: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          id?: string
          name: string
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          id?: string
          name?: string
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "email_campaigns_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_campaigns_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      email_cron_config: {
        Row: {
          api_endpoint: string
          cron_secret: string | null
          enabled: boolean | null
          id: number
          last_run_at: string | null
          last_run_status: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          api_endpoint?: string
          cron_secret?: string | null
          enabled?: boolean | null
          id?: number
          last_run_at?: string | null
          last_run_status?: string | null
          updated_at?: string | null
        }
        Update: {
          api_endpoint?: string
          cron_secret?: string | null
          enabled?: boolean | null
          id?: number
          last_run_at?: string | null
          last_run_status?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      email_drafts: {
        Row: {
          created_at: string | null
          created_by: string | null
          html_content: string | null
          id: string
          recipients: Json | null
          scheduled_for: string | null
          subject: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          created_by?: string | null
          html_content?: string | null
          id?: string
          recipients?: Json | null
          scheduled_for?: string | null
          subject?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          html_content?: string | null
          id?: string
          recipients?: Json | null
          scheduled_for?: string | null
          subject?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "email_drafts_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_drafts_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      email_provider_events: {
        Row: {
          event_id: string
          event_type: string
          id: string
          occurred_at: string
          payload: NonNullable<Json>
          processed_at: string | null
          processing_error: string | null
          provider: string
          provider_message_id: string
          received_at: string
        }
        ComputedFields: never
        Insert: {
          event_id: string
          event_type: string
          id?: string
          occurred_at: string
          payload: NonNullable<Json>
          processed_at?: string | null
          processing_error?: string | null
          provider: string
          provider_message_id: string
          received_at?: string
        }
        Update: {
          event_id?: string
          event_type?: string
          id?: string
          occurred_at?: string
          payload?: NonNullable<Json>
          processed_at?: string | null
          processing_error?: string | null
          provider?: string
          provider_message_id?: string
          received_at?: string
        }
        Relationships: []
      }
      email_sends: {
        Row: {
          bounce_reason: string | null
          bounced_at: string | null
          campaign_id: string | null
          click_count: number | null
          clicked_at: string | null
          complained_at: string | null
          created_at: string | null
          delivered_at: string | null
          delivery_delayed_at: string | null
          error_message: string | null
          html_content: string
          id: string
          idempotency_key: string | null
          open_count: number | null
          opened_at: string | null
          plain_text_content: string | null
          provider: string | null
          provider_message_id: string | null
          recipient_email: string
          recipient_name: string | null
          recipient_source: string
          recipient_source_id: string
          retry_count: number | null
          sent_at: string | null
          sent_by: string | null
          sequence_enrollment_id: string | null
          sequence_id: string | null
          sequence_step_number: number | null
          status: string | null
          subject: string
          tracking_id: string | null
          unsubscribed_at: string | null
        }
        ComputedFields: never
        Insert: {
          bounce_reason?: string | null
          bounced_at?: string | null
          campaign_id?: string | null
          click_count?: number | null
          clicked_at?: string | null
          complained_at?: string | null
          created_at?: string | null
          delivered_at?: string | null
          delivery_delayed_at?: string | null
          error_message?: string | null
          html_content: string
          id?: string
          idempotency_key?: string | null
          open_count?: number | null
          opened_at?: string | null
          plain_text_content?: string | null
          provider?: string | null
          provider_message_id?: string | null
          recipient_email: string
          recipient_name?: string | null
          recipient_source: string
          recipient_source_id: string
          retry_count?: number | null
          sent_at?: string | null
          sent_by?: string | null
          sequence_enrollment_id?: string | null
          sequence_id?: string | null
          sequence_step_number?: number | null
          status?: string | null
          subject: string
          tracking_id?: string | null
          unsubscribed_at?: string | null
        }
        Update: {
          bounce_reason?: string | null
          bounced_at?: string | null
          campaign_id?: string | null
          click_count?: number | null
          clicked_at?: string | null
          complained_at?: string | null
          created_at?: string | null
          delivered_at?: string | null
          delivery_delayed_at?: string | null
          error_message?: string | null
          html_content?: string
          id?: string
          idempotency_key?: string | null
          open_count?: number | null
          opened_at?: string | null
          plain_text_content?: string | null
          provider?: string | null
          provider_message_id?: string | null
          recipient_email?: string
          recipient_name?: string | null
          recipient_source?: string
          recipient_source_id?: string
          retry_count?: number | null
          sent_at?: string | null
          sent_by?: string | null
          sequence_enrollment_id?: string | null
          sequence_id?: string | null
          sequence_step_number?: number | null
          status?: string | null
          subject?: string
          tracking_id?: string | null
          unsubscribed_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "email_sends_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "email_campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_sends_sent_by_fkey"
            columns: ["sent_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_sends_sent_by_fkey"
            columns: ["sent_by"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_sends_sequence_enrollment_id_fkey"
            columns: ["sequence_enrollment_id"]
            isOneToOne: false
            referencedRelation: "email_sequence_enrollments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_sends_sequence_id_fkey"
            columns: ["sequence_id"]
            isOneToOne: false
            referencedRelation: "email_sequences"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_sends_sequence_step_fkey"
            columns: ["sequence_id", "sequence_step_number"]
            isOneToOne: false
            referencedRelation: "email_sequence_steps"
            referencedColumns: ["sequence_id", "step_number"]
          }
        ]
      }
      email_sequence_enrollments: {
        Row: {
          created_at: string
          current_step_number: number
          enrolled_at: string
          exit_reason: string | null
          failure_count: number
          id: string
          last_email_send_id: string | null
          last_error: string | null
          last_sent_at: string | null
          next_send_at: string | null
          next_step_number: number | null
          processing_started_at: string | null
          recipient_email: string
          recipient_source: string
          recipient_source_id: string
          sequence_id: string
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          current_step_number?: number
          enrolled_at?: string
          exit_reason?: string | null
          failure_count?: number
          id?: string
          last_email_send_id?: string | null
          last_error?: string | null
          last_sent_at?: string | null
          next_send_at?: string | null
          next_step_number?: number | null
          processing_started_at?: string | null
          recipient_email: string
          recipient_source: string
          recipient_source_id: string
          sequence_id: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          current_step_number?: number
          enrolled_at?: string
          exit_reason?: string | null
          failure_count?: number
          id?: string
          last_email_send_id?: string | null
          last_error?: string | null
          last_sent_at?: string | null
          next_send_at?: string | null
          next_step_number?: number | null
          processing_started_at?: string | null
          recipient_email?: string
          recipient_source?: string
          recipient_source_id?: string
          sequence_id?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "email_sequence_enrollments_last_email_send_id_fkey"
            columns: ["last_email_send_id"]
            isOneToOne: false
            referencedRelation: "email_sends"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_sequence_enrollments_sequence_id_fkey"
            columns: ["sequence_id"]
            isOneToOne: false
            referencedRelation: "email_sequences"
            referencedColumns: ["id"]
          }
        ]
      }
      email_sequence_steps: {
        Row: {
          created_at: string
          delay_days_after_previous: number
          html_content: string
          id: string
          plain_text: string | null
          sequence_id: string
          step_number: number
          subject: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          delay_days_after_previous?: number
          html_content: string
          id?: string
          plain_text?: string | null
          sequence_id: string
          step_number: number
          subject: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          delay_days_after_previous?: number
          html_content?: string
          id?: string
          plain_text?: string | null
          sequence_id?: string
          step_number?: number
          subject?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "email_sequence_steps_sequence_id_fkey"
            columns: ["sequence_id"]
            isOneToOne: false
            referencedRelation: "email_sequences"
            referencedColumns: ["id"]
          }
        ]
      }
      email_sequences: {
        Row: {
          created_at: string
          description: string | null
          display_name: string
          id: string
          key: string
          status: string
          trigger_type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          display_name: string
          id?: string
          key: string
          status?: string
          trigger_type: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          display_name?: string
          id?: string
          key?: string
          status?: string
          trigger_type?: string
          updated_at?: string
        }
        Relationships: []
      }
      email_templates: {
        Row: {
          created_at: string | null
          created_by: string | null
          description: string | null
          html_content: string
          id: string
          is_default: boolean | null
          name: string
          subject: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          html_content: string
          id?: string
          is_default?: boolean | null
          name: string
          subject: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          html_content?: string
          id?: string
          is_default?: boolean | null
          name?: string
          subject?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "email_templates_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_templates_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      email_tracking_events: {
        Row: {
          city: string | null
          classification: string
          classification_reason: string | null
          classifier_version: string
          country: string | null
          created_at: string | null
          email_send_id: string
          event_type: string
          id: string
          ip_address: string | null
          link_url: string | null
          provider_event_id: string | null
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          city?: string | null
          classification?: string
          classification_reason?: string | null
          classifier_version?: string
          country?: string | null
          created_at?: string | null
          email_send_id: string
          event_type: string
          id?: string
          ip_address?: string | null
          link_url?: string | null
          provider_event_id?: string | null
          user_agent?: string | null
        }
        Update: {
          city?: string | null
          classification?: string
          classification_reason?: string | null
          classifier_version?: string
          country?: string | null
          created_at?: string | null
          email_send_id?: string
          event_type?: string
          id?: string
          ip_address?: string | null
          link_url?: string | null
          provider_event_id?: string | null
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "email_tracking_events_email_send_id_fkey"
            columns: ["email_send_id"]
            isOneToOne: false
            referencedRelation: "email_sends"
            referencedColumns: ["id"]
          }
        ]
      }
      email_unsubscribes: {
        Row: {
          email: string
          id: string
          reason: string | null
          source: string | null
          source_id: string | null
          unsubscribed_at: string | null
        }
        ComputedFields: never
        Insert: {
          email: string
          id?: string
          reason?: string | null
          source?: string | null
          source_id?: string | null
          unsubscribed_at?: string | null
        }
        Update: {
          email?: string
          id?: string
          reason?: string | null
          source?: string | null
          source_id?: string | null
          unsubscribed_at?: string | null
        }
        Relationships: []
      }
      email_update_table: {
        Row: {
          created_at: string
          id: number
          value: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: number
          value?: string | null
        }
        Update: {
          created_at?: string
          id?: number
          value?: string | null
        }
        Relationships: []
      }
      enneagram_test_attempts: {
        Row: {
          attempt_key: string
          backs: number
          came_from: string | null
          created_at: string
          device: string | null
          fingerprint: string | null
          finished_at: string | null
          id: number
          last_screen: string
          restarts: number
          result_id: number | null
          resumed: boolean
          screen_ms: NonNullable<Json>
          seq: number
          signed_in: boolean
          source: string
          started_at: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attempt_key: string
          backs?: number
          came_from?: string | null
          created_at?: string
          device?: string | null
          fingerprint?: string | null
          finished_at?: string | null
          id?: never
          last_screen?: string
          restarts?: number
          result_id?: number | null
          resumed?: boolean
          screen_ms?: NonNullable<Json>
          seq?: number
          signed_in?: boolean
          source?: string
          started_at?: string | null
          updated_at?: string
        }
        Update: {
          attempt_key?: string
          backs?: number
          came_from?: string | null
          created_at?: string
          device?: string | null
          fingerprint?: string | null
          finished_at?: string | null
          id?: never
          last_screen?: string
          restarts?: number
          result_id?: number | null
          resumed?: boolean
          screen_ms?: NonNullable<Json>
          seq?: number
          signed_in?: boolean
          source?: string
          started_at?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "enneagram_test_attempts_result_id_fkey"
            columns: ["result_id"]
            isOneToOne: false
            referencedRelation: "enneagram_test_results"
            referencedColumns: ["id"]
          }
        ]
      }
      enneagram_test_follows: {
        Row: {
          comment_id: number | null
          created_at: string
          fingerprint: string | null
          id: number
          last_notified_at: string | null
          last_seen_comment_id: number
          question_id: number
          result_id: number
          step: number | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          comment_id?: number | null
          created_at?: string
          fingerprint?: string | null
          id?: never
          last_notified_at?: string | null
          last_seen_comment_id?: number
          question_id: number
          result_id: number
          step?: number | null
          user_id?: string | null
        }
        Update: {
          comment_id?: number | null
          created_at?: string
          fingerprint?: string | null
          id?: never
          last_notified_at?: string | null
          last_seen_comment_id?: number
          question_id?: number
          result_id?: number
          step?: number | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "enneagram_test_follows_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "enneagram_test_follows_result_id_fkey"
            columns: ["result_id"]
            isOneToOne: false
            referencedRelation: "enneagram_test_results"
            referencedColumns: ["id"]
          }
        ]
      }
      enneagram_test_reads: {
        Row: {
          created_at: string
          emotion: string
          id: number
          note: string | null
          notified_at: string | null
          picked_type: number
          reader_name: string | null
          result_id: number
          strength: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          emotion: string
          id?: never
          note?: string | null
          notified_at?: string | null
          picked_type: number
          reader_name?: string | null
          result_id: number
          strength: string
        }
        Update: {
          created_at?: string
          emotion?: string
          id?: never
          note?: string | null
          notified_at?: string | null
          picked_type?: number
          reader_name?: string | null
          result_id?: number
          strength?: string
        }
        Relationships: [
          {
            foreignKeyName: "enneagram_test_reads_result_id_fkey"
            columns: ["result_id"]
            isOneToOne: false
            referencedRelation: "enneagram_test_results"
            referencedColumns: ["id"]
          }
        ]
      }
      enneagram_test_result_events: {
        Row: {
          created_at: string
          detail: string | null
          event: string
          id: number
          result_id: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          detail?: string | null
          event: string
          id?: never
          result_id: number
        }
        Update: {
          created_at?: string
          detail?: string | null
          event?: string
          id?: never
          result_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "enneagram_test_result_events_result_id_fkey"
            columns: ["result_id"]
            isOneToOne: false
            referencedRelation: "enneagram_test_results"
            referencedColumns: ["id"]
          }
        ]
      }
      enneagram_test_results: {
        Row: {
          account_email: string | null
          account_linked_at: string | null
          account_requested_at: string | null
          account_user_id: string | null
          created_at: string
          display_name: string | null
          emotion: string
          id: number
          notify_email: string | null
          notify_opted_in_at: string | null
          notify_sent_count: number
          path: NonNullable<Json>
          read_token: string
          result_token: string
          strength: string
          types: number[]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_email?: string | null
          account_linked_at?: string | null
          account_requested_at?: string | null
          account_user_id?: string | null
          created_at?: string
          display_name?: string | null
          emotion: string
          id?: never
          notify_email?: string | null
          notify_opted_in_at?: string | null
          notify_sent_count?: number
          path?: NonNullable<Json>
          read_token: string
          result_token: string
          strength: string
          types: number[]
          updated_at?: string
        }
        Update: {
          account_email?: string | null
          account_linked_at?: string | null
          account_requested_at?: string | null
          account_user_id?: string | null
          created_at?: string
          display_name?: string | null
          emotion?: string
          id?: never
          notify_email?: string | null
          notify_opted_in_at?: string | null
          notify_sent_count?: number
          path?: NonNullable<Json>
          read_token?: string
          result_token?: string
          strength?: string
          types?: number[]
          updated_at?: string
        }
        Relationships: []
      }
      flag_reasons: {
        Row: {
          created_at: string
          deleted_at: string | null
          id: number
          reason: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          deleted_at?: string | null
          id?: number
          reason?: string | null
        }
        Update: {
          created_at?: string
          deleted_at?: string | null
          id?: number
          reason?: string | null
        }
        Relationships: []
      }
      flagged_comments: {
        Row: {
          cleared_at: string | null
          comment_id: number | null
          created_at: string
          description: string | null
          flagged_by: string | null
          id: number
          reason_id: number | null
          removed_at: string | null
        }
        ComputedFields: never
        Insert: {
          cleared_at?: string | null
          comment_id?: number | null
          created_at?: string
          description?: string | null
          flagged_by?: string | null
          id?: number
          reason_id?: number | null
          removed_at?: string | null
        }
        Update: {
          cleared_at?: string | null
          comment_id?: number | null
          created_at?: string
          description?: string | null
          flagged_by?: string | null
          id?: number
          reason_id?: number | null
          removed_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "flagged_comments_comment_id_fkey"
            columns: ["comment_id"]
            isOneToOne: false
            referencedRelation: "comments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "flagged_comments_flagged_by_fkey"
            columns: ["flagged_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "flagged_comments_flagged_by_fkey"
            columns: ["flagged_by"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "flagged_comments_reason_id_fkey"
            columns: ["reason_id"]
            isOneToOne: false
            referencedRelation: "flag_reasons"
            referencedColumns: ["id"]
          }
        ]
      }
      give_first_funnel_events: {
        Row: {
          created_at: string
          event_type: string
          fingerprint: string
          id: number
          path: string | null
          question_id: number
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_type: string
          fingerprint: string
          id?: number
          path?: string | null
          question_id: number
          user_id?: string | null
        }
        Update: {
          created_at?: string
          event_type?: string
          fingerprint?: string
          id?: number
          path?: string | null
          question_id?: number
          user_id?: string | null
        }
        Relationships: []
      }
      host_reply_drafts: {
        Row: {
          acted_at: string | null
          comment_id: number
          created_at: string
          digest_sent_at: string | null
          draft_a: string
          draft_b: string
          id: number
          low_effort: boolean
          model: string | null
          posted_comment_id: number | null
          posted_text: string | null
          question_id: number | null
          status: string
          take_rank_at_post: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          acted_at?: string | null
          comment_id: number
          created_at?: string
          digest_sent_at?: string | null
          draft_a: string
          draft_b: string
          id?: number
          low_effort?: boolean
          model?: string | null
          posted_comment_id?: number | null
          posted_text?: string | null
          question_id?: number | null
          status?: string
          take_rank_at_post?: number | null
          updated_at?: string
        }
        Update: {
          acted_at?: string | null
          comment_id?: number
          created_at?: string
          digest_sent_at?: string | null
          draft_a?: string
          draft_b?: string
          id?: number
          low_effort?: boolean
          model?: string | null
          posted_comment_id?: number | null
          posted_text?: string | null
          question_id?: number | null
          status?: string
          take_rank_at_post?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "host_reply_drafts_comment_id_fkey"
            columns: ["comment_id"]
            isOneToOne: true
            referencedRelation: "comments"
            referencedColumns: ["id"]
          }
        ]
      }
      link_domain_owners: {
        Row: {
          created_at: string | null
          email: string | null
          first_name: string | null
          id: number
          last_name: string | null
          linked_domain_id: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          email?: string | null
          first_name?: string | null
          id?: number
          last_name?: string | null
          linked_domain_id?: number | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          email?: string | null
          first_name?: string | null
          id?: number
          last_name?: string | null
          linked_domain_id?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "link_domain_owners_linked_domain_id_fkey"
            columns: ["linked_domain_id"]
            isOneToOne: false
            referencedRelation: "link_domains"
            referencedColumns: ["id"]
          }
        ]
      }
      link_domains: {
        Row: {
          created_at: string | null
          domain: string | null
          id: number
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          domain?: string | null
          id?: number
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          domain?: string | null
          id?: number
          updated_at?: string | null
        }
        Relationships: []
      }
      link_drops: {
        Row: {
          address_id: number | null
          created_at: string
          external_id: string
          id: number
          number_of_drops: number | null
          number_of_hits: number | null
          question_id: number | null
        }
        ComputedFields: never
        Insert: {
          address_id?: number | null
          created_at?: string
          external_id: string
          id?: number
          number_of_drops?: number | null
          number_of_hits?: number | null
          question_id?: number | null
        }
        Update: {
          address_id?: number | null
          created_at?: string
          external_id?: string
          id?: number
          number_of_drops?: number | null
          number_of_hits?: number | null
          question_id?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "link_drops_address_id_fkey"
            columns: ["address_id"]
            isOneToOne: false
            referencedRelation: "addresses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "link_drops_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          }
        ]
      }
      links: {
        Row: {
          clicks: number | null
          created_at: string | null
          domain_id: number
          id: number
          meta_description: string | null
          meta_image: string | null
          meta_title: string | null
          question_id: number | null
          summary: string | null
          updated_at: string | null
          url: string | null
        }
        ComputedFields: never
        Insert: {
          clicks?: number | null
          created_at?: string | null
          domain_id: number
          id?: number
          meta_description?: string | null
          meta_image?: string | null
          meta_title?: string | null
          question_id?: number | null
          summary?: string | null
          updated_at?: string | null
          url?: string | null
        }
        Update: {
          clicks?: number | null
          created_at?: string | null
          domain_id?: number
          id?: number
          meta_description?: string | null
          meta_image?: string | null
          meta_title?: string | null
          question_id?: number | null
          summary?: string | null
          updated_at?: string | null
          url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "links_domain_id_fkey"
            columns: ["domain_id"]
            isOneToOne: false
            referencedRelation: "link_domains"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "links_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          }
        ]
      }
      "new-words": {
        Row: {
          created_at: string | null
          id: number
          stem: string | null
          word: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: number
          stem?: string | null
          word?: string | null
        }
        Update: {
          created_at?: string | null
          id?: number
          stem?: string | null
          word?: string | null
        }
        Relationships: []
      }
      newsletter_signup_security_events: {
        Row: {
          context: NonNullable<Json>
          created_at: string
          fingerprint: string | null
          id: string
          identifier_hash: string | null
          ip_hash: string
          outcome: string
          user_agent_hash: string | null
        }
        ComputedFields: never
        Insert: {
          context?: NonNullable<Json>
          created_at?: string
          fingerprint?: string | null
          id?: string
          identifier_hash?: string | null
          ip_hash: string
          outcome: string
          user_agent_hash?: string | null
        }
        Update: {
          context?: NonNullable<Json>
          created_at?: string
          fingerprint?: string | null
          id?: string
          identifier_hash?: string | null
          ip_hash?: string
          outcome?: string
          user_agent_hash?: string | null
        }
        Relationships: []
      }
      nine_takes: {
        Row: {
          created_at: string
          id: number
          model: string | null
          situation: string
          subject_slug: string
          subject_type: string
          takes: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: number
          model?: string | null
          situation: string
          subject_slug: string
          subject_type: string
          takes: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: number
          model?: string | null
          situation?: string
          subject_slug?: string
          subject_type?: string
          takes?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: []
      }
      nine_user_takes: {
        Row: {
          created_at: string
          fingerprint: string | null
          id: number
          resonant_type: number | null
          self_reported_type: number | null
          subject_slug: string
          subject_type: string
          take: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          fingerprint?: string | null
          id?: number
          resonant_type?: number | null
          self_reported_type?: number | null
          subject_slug: string
          subject_type: string
          take: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          fingerprint?: string | null
          id?: number
          resonant_type?: number | null
          self_reported_type?: number | null
          subject_slug?: string
          subject_type?: string
          take?: string
          user_id?: string | null
        }
        Relationships: []
      }
      notification_preferences: {
        Row: {
          email_digest: boolean
          email_replies: boolean
          like_on_take: boolean
          reply_to_take: boolean
          take_on_answered_question: boolean
          take_on_your_question: boolean
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          email_digest?: boolean
          email_replies?: boolean
          like_on_take?: boolean
          reply_to_take?: boolean
          take_on_answered_question?: boolean
          take_on_your_question?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          email_digest?: boolean
          email_replies?: boolean
          like_on_take?: boolean
          reply_to_take?: boolean
          take_on_answered_question?: boolean
          take_on_your_question?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notification_preferences_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notification_preferences_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      notifications: {
        Row: {
          actor_enneagram: string
          comment_id: number | null
          created_at: string
          email_attempts: number
          email_claimed_at: string | null
          email_error: string | null
          email_status: string
          emailed_at: string | null
          id: number
          kind: string
          question_id: number | null
          read_at: string | null
          recipient_id: string
          source_id: number
          subject_comment_id: number | null
        }
        ComputedFields: never
        Insert: {
          actor_enneagram: string
          comment_id?: number | null
          created_at?: string
          email_attempts?: number
          email_claimed_at?: string | null
          email_error?: string | null
          email_status?: string
          emailed_at?: string | null
          id?: number
          kind: string
          question_id?: number | null
          read_at?: string | null
          recipient_id: string
          source_id: number
          subject_comment_id?: number | null
        }
        Update: {
          actor_enneagram?: string
          comment_id?: number | null
          created_at?: string
          email_attempts?: number
          email_claimed_at?: string | null
          email_error?: string | null
          email_status?: string
          emailed_at?: string | null
          id?: number
          kind?: string
          question_id?: number | null
          read_at?: string | null
          recipient_id?: string
          source_id?: number
          subject_comment_id?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "notifications_recipient_id_fkey"
            columns: ["recipient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_recipient_id_fkey"
            columns: ["recipient_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      page_analytics_sessions: {
        Row: {
          created_at: string
          ended_at: string | null
          entry_path: string | null
          exit_path: string | null
          fingerprint: string
          id: string
          last_seen_at: string
          page_count: number
          session_key: string
          started_at: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          ended_at?: string | null
          entry_path?: string | null
          exit_path?: string | null
          fingerprint: string
          id?: string
          last_seen_at?: string
          page_count?: number
          session_key: string
          started_at?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          ended_at?: string | null
          entry_path?: string | null
          exit_path?: string | null
          fingerprint?: string
          id?: string
          last_seen_at?: string
          page_count?: number
          session_key?: string
          started_at?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      page_analytics_visits: {
        Row: {
          acquisition_source: string | null
          click_id_type: string | null
          click_id_value: string | null
          content_slug: string | null
          content_type: string | null
          created_at: string
          ended_at: string | null
          engaged_ms: number
          fingerprint: string
          id: number
          is_exit: boolean
          landing_query: string | null
          max_scroll_pct: number
          path: string
          path_group: string
          referrer_host: string | null
          route_id: string | null
          session_id: string
          started_at: string
          updated_at: string
          user_id: string | null
          utm_campaign: string | null
          utm_content: string | null
          utm_medium: string | null
          utm_source: string | null
          utm_term: string | null
          visit_key: string
        }
        ComputedFields: never
        Insert: {
          acquisition_source?: string | null
          click_id_type?: string | null
          click_id_value?: string | null
          content_slug?: string | null
          content_type?: string | null
          created_at?: string
          ended_at?: string | null
          engaged_ms?: number
          fingerprint: string
          id?: number
          is_exit?: boolean
          landing_query?: string | null
          max_scroll_pct?: number
          path: string
          path_group: string
          referrer_host?: string | null
          route_id?: string | null
          session_id: string
          started_at?: string
          updated_at?: string
          user_id?: string | null
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
          visit_key: string
        }
        Update: {
          acquisition_source?: string | null
          click_id_type?: string | null
          click_id_value?: string | null
          content_slug?: string | null
          content_type?: string | null
          created_at?: string
          ended_at?: string | null
          engaged_ms?: number
          fingerprint?: string
          id?: number
          is_exit?: boolean
          landing_query?: string | null
          max_scroll_pct?: number
          path?: string
          path_group?: string
          referrer_host?: string | null
          route_id?: string | null
          session_id?: string
          started_at?: string
          updated_at?: string
          user_id?: string | null
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
          visit_key?: string
        }
        Relationships: [
          {
            foreignKeyName: "page_analytics_visits_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "page_analytics_sessions"
            referencedColumns: ["id"]
          }
        ]
      }
      permissions: {
        Row: {
          can_ask_question: boolean | null
          created_at: string
          id: number
          profile_id: string | null
        }
        ComputedFields: never
        Insert: {
          can_ask_question?: boolean | null
          created_at?: string
          id?: number
          profile_id?: string | null
        }
        Update: {
          can_ask_question?: boolean | null
          created_at?: string
          id?: number
          profile_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "permissions_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "permissions_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      permissions_demo: {
        Row: {
          can_ask_question: boolean | null
          created_at: string
          id: number
          profile_id: string | null
        }
        ComputedFields: never
        Insert: {
          can_ask_question?: boolean | null
          created_at?: string
          id?: number
          profile_id?: string | null
        }
        Update: {
          can_ask_question?: boolean | null
          created_at?: string
          id?: number
          profile_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "permissions_demo_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles_demo"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "permissions_demo_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "public_profiles_demo"
            referencedColumns: ["id"]
          }
        ]
      }
      person_suggestions: {
        Row: {
          created_at: string
          email: string | null
          id: number
          person_name: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          id?: number
          person_name?: string | null
        }
        Update: {
          created_at?: string
          email?: string | null
          id?: number
          person_name?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          admin: boolean | null
          avatar_url: string | null
          canAskQuestion: boolean | null
          created_at: string | null
          email: string | null
          enneagram: string | null
          external_id: string | null
          first_acquisition_source: string | null
          first_entry_surface: string | null
          first_landing_path: string | null
          first_name: string | null
          first_referrer_host: string | null
          first_touch_fingerprint: string | null
          first_visit_at: string | null
          id: string
          last_name: string | null
          re_permissioned_at: string | null
          username: string | null
          website: string | null
        }
        ComputedFields: never
        Insert: {
          admin?: boolean | null
          avatar_url?: string | null
          canAskQuestion?: boolean | null
          created_at?: string | null
          email?: string | null
          enneagram?: string | null
          external_id?: string | null
          first_acquisition_source?: string | null
          first_entry_surface?: string | null
          first_landing_path?: string | null
          first_name?: string | null
          first_referrer_host?: string | null
          first_touch_fingerprint?: string | null
          first_visit_at?: string | null
          id: string
          last_name?: string | null
          re_permissioned_at?: string | null
          username?: string | null
          website?: string | null
        }
        Update: {
          admin?: boolean | null
          avatar_url?: string | null
          canAskQuestion?: boolean | null
          created_at?: string | null
          email?: string | null
          enneagram?: string | null
          external_id?: string | null
          first_acquisition_source?: string | null
          first_entry_surface?: string | null
          first_landing_path?: string | null
          first_name?: string | null
          first_referrer_host?: string | null
          first_touch_fingerprint?: string | null
          first_visit_at?: string | null
          id?: string
          last_name?: string | null
          re_permissioned_at?: string | null
          username?: string | null
          website?: string | null
        }
        Relationships: []
      }
      profiles_demo: {
        Row: {
          admin: boolean | null
          avatar_url: string | null
          canAskQuestion: boolean | null
          created_at: string | null
          email: string | null
          enneagram: string | null
          external_id: string | null
          first_name: string | null
          id: string
          last_name: string | null
          username: string | null
          website: string | null
        }
        ComputedFields: never
        Insert: {
          admin?: boolean | null
          avatar_url?: string | null
          canAskQuestion?: boolean | null
          created_at?: string | null
          email?: string | null
          enneagram?: string | null
          external_id?: string | null
          first_name?: string | null
          id?: string
          last_name?: string | null
          username?: string | null
          website?: string | null
        }
        Update: {
          admin?: boolean | null
          avatar_url?: string | null
          canAskQuestion?: boolean | null
          created_at?: string | null
          email?: string | null
          enneagram?: string | null
          external_id?: string | null
          first_name?: string | null
          id?: string
          last_name?: string | null
          username?: string | null
          website?: string | null
        }
        Relationships: []
      }
      question_answer_summaries: {
        Row: {
          failed_at: string | null
          failed_comment_count: number | null
          generated_at: string
          model: string | null
          question_id: number
          source_comment_count: number
          summary: string | null
        }
        ComputedFields: never
        Insert: {
          failed_at?: string | null
          failed_comment_count?: number | null
          generated_at?: string
          model?: string | null
          question_id: number
          source_comment_count?: number
          summary?: string | null
        }
        Update: {
          failed_at?: string | null
          failed_comment_count?: number | null
          generated_at?: string
          model?: string | null
          question_id?: number
          source_comment_count?: number
          summary?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "question_answer_summaries_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: true
            referencedRelation: "questions"
            referencedColumns: ["id"]
          }
        ]
      }
      question_categories: {
        Row: {
          category_name: string
          id: number
          intro_context: NonNullable<Json>
          intro_description: string | null
          intro_generated_at: string | null
          intro_markdown: string | null
          intro_prompt_version: string | null
          intro_reviewed_at: string | null
          intro_source: string
          intro_status: string
          intro_updated_at: string
          intro_updated_by: string | null
          level: number | null
          parent_id: number | null
          scope: string | null
          slug: string
          topic_key: string | null
        }
        ComputedFields: never
        Insert: {
          category_name: string
          id: number
          intro_context?: NonNullable<Json>
          intro_description?: string | null
          intro_generated_at?: string | null
          intro_markdown?: string | null
          intro_prompt_version?: string | null
          intro_reviewed_at?: string | null
          intro_source?: string
          intro_status?: string
          intro_updated_at?: string
          intro_updated_by?: string | null
          level?: number | null
          parent_id?: number | null
          scope?: string | null
          slug: string
          topic_key?: string | null
        }
        Update: {
          category_name?: string
          id?: number
          intro_context?: NonNullable<Json>
          intro_description?: string | null
          intro_generated_at?: string | null
          intro_markdown?: string | null
          intro_prompt_version?: string | null
          intro_reviewed_at?: string | null
          intro_source?: string
          intro_status?: string
          intro_updated_at?: string
          intro_updated_by?: string | null
          level?: number | null
          parent_id?: number | null
          scope?: string | null
          slug?: string
          topic_key?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "question_categories_intro_updated_by_fkey"
            columns: ["intro_updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_categories_intro_updated_by_fkey"
            columns: ["intro_updated_by"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_categories_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "question_categories"
            referencedColumns: ["id"]
          }
        ]
      }
      question_category_intro_runs: {
        Row: {
          category_id: number
          context: NonNullable<Json>
          created_at: string
          created_by: string | null
          error: string | null
          finished_at: string | null
          id: string
          model: string | null
          output: Json | null
          prompt_version: string | null
          started_at: string
          status: string
          trigger: string
        }
        ComputedFields: never
        Insert: {
          category_id: number
          context?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          error?: string | null
          finished_at?: string | null
          id?: string
          model?: string | null
          output?: Json | null
          prompt_version?: string | null
          started_at?: string
          status: string
          trigger: string
        }
        Update: {
          category_id?: number
          context?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          error?: string | null
          finished_at?: string | null
          id?: string
          model?: string | null
          output?: Json | null
          prompt_version?: string | null
          started_at?: string
          status?: string
          trigger?: string
        }
        Relationships: [
          {
            foreignKeyName: "question_category_intro_runs_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "question_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_category_intro_runs_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_category_intro_runs_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      question_category_tags: {
        Row: {
          fit: number | null
          question_id: number
          source: string
          tag_id: number
        }
        ComputedFields: never
        Insert: {
          fit?: number | null
          question_id: number
          source?: string
          tag_id: number
        }
        Update: {
          fit?: number | null
          question_id?: number
          source?: string
          tag_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "question_category_tags_tag_id_fkey"
            columns: ["tag_id"]
            isOneToOne: false
            referencedRelation: "question_categories"
            referencedColumns: ["id"]
          }
        ]
      }
      question_category_tags_backup_20261122: {
        Row: {
          captured_at: string | null
          category_name: string | null
          question_id: number | null
          tag_id: number | null
        }
        ComputedFields: never
        Insert: {
          captured_at?: string | null
          category_name?: string | null
          question_id?: number | null
          tag_id?: number | null
        }
        Update: {
          captured_at?: string | null
          category_name?: string | null
          question_id?: number | null
          tag_id?: number | null
        }
        Relationships: []
      }
      question_classifications: {
        Row: {
          candidates: NonNullable<Json>
          classified_at: string
          input_hash: string
          model: string
          question_id: number
          scores: NonNullable<Json>
          status: string
          taxonomy_hash: string
          topics: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          candidates?: NonNullable<Json>
          classified_at?: string
          input_hash: string
          model: string
          question_id: number
          scores?: NonNullable<Json>
          status: string
          taxonomy_hash: string
          topics?: NonNullable<Json>
        }
        Update: {
          candidates?: NonNullable<Json>
          classified_at?: string
          input_hash?: string
          model?: string
          question_id?: number
          scores?: NonNullable<Json>
          status?: string
          taxonomy_hash?: string
          topics?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "question_classifications_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: true
            referencedRelation: "questions"
            referencedColumns: ["id"]
          }
        ]
      }
      question_distribution_settings: {
        Row: {
          default_max_duration_days: number
          default_target_unique_impressions: number
          fallback_question_id: number | null
          id: boolean
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          default_max_duration_days?: number
          default_target_unique_impressions?: number
          fallback_question_id?: number | null
          id?: boolean
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          default_max_duration_days?: number
          default_target_unique_impressions?: number
          fallback_question_id?: number | null
          id?: boolean
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "question_distribution_settings_fallback_question_id_fkey"
            columns: ["fallback_question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_distribution_settings_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_distribution_settings_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      question_feature_impressions: {
        Row: {
          created_at: string
          fingerprint_hash: string
          run_id: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          fingerprint_hash: string
          run_id: number
        }
        Update: {
          created_at?: string
          fingerprint_hash?: string
          run_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "question_feature_impressions_run_id_fkey"
            columns: ["run_id"]
            isOneToOne: false
            referencedRelation: "question_feature_runs"
            referencedColumns: ["id"]
          }
        ]
      }
      question_feature_runs: {
        Row: {
          created_at: string
          created_by: string | null
          ended_at: string | null
          ended_reason: string | null
          ends_at: string
          id: number
          max_duration_days: number
          operator_notes: string | null
          paused_at: string | null
          qualified_unique_impressions: number
          question_id: number
          reason_selected: string
          selection_mode: string
          started_at: string
          status: string
          target_unique_impressions: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          ended_at?: string | null
          ended_reason?: string | null
          ends_at: string
          id?: number
          max_duration_days?: number
          operator_notes?: string | null
          paused_at?: string | null
          qualified_unique_impressions?: number
          question_id: number
          reason_selected: string
          selection_mode?: string
          started_at?: string
          status?: string
          target_unique_impressions?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          ended_at?: string | null
          ended_reason?: string | null
          ends_at?: string
          id?: number
          max_duration_days?: number
          operator_notes?: string | null
          paused_at?: string | null
          qualified_unique_impressions?: number
          question_id?: number
          reason_selected?: string
          selection_mode?: string
          started_at?: string
          status?: string
          target_unique_impressions?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "question_feature_runs_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_feature_runs_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_feature_runs_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          }
        ]
      }
      question_invite_answers: {
        Row: {
          comment_id: number
          created_at: string
          friend_name: string | null
          id: number
          invite_id: string
          notified_at: string | null
        }
        ComputedFields: never
        Insert: {
          comment_id: number
          created_at?: string
          friend_name?: string | null
          id?: never
          invite_id: string
          notified_at?: string | null
        }
        Update: {
          comment_id?: number
          created_at?: string
          friend_name?: string | null
          id?: never
          invite_id?: string
          notified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "question_invite_answers_comment_id_fkey"
            columns: ["comment_id"]
            isOneToOne: false
            referencedRelation: "comments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_invite_answers_invite_id_fkey"
            columns: ["invite_id"]
            isOneToOne: false
            referencedRelation: "question_invites"
            referencedColumns: ["id"]
          }
        ]
      }
      question_invites: {
        Row: {
          created_at: string
          id: string
          notify_sent_count: number
          notify_stopped_at: string | null
          question_id: number
          sender_comment_id: number
          sender_email: string
          sender_fingerprint: string | null
          sender_name: string
          sender_user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          notify_sent_count?: number
          notify_stopped_at?: string | null
          question_id: number
          sender_comment_id: number
          sender_email: string
          sender_fingerprint?: string | null
          sender_name: string
          sender_user_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          notify_sent_count?: number
          notify_stopped_at?: string | null
          question_id?: number
          sender_comment_id?: number
          sender_email?: string
          sender_fingerprint?: string | null
          sender_name?: string
          sender_user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "question_invites_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_invites_sender_comment_id_fkey"
            columns: ["sender_comment_id"]
            isOneToOne: true
            referencedRelation: "comments"
            referencedColumns: ["id"]
          }
        ]
      }
      question_keywords: {
        Row: {
          created_at: string
          id: number
          keywords: string | null
          question_id: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: number
          keywords?: string | null
          question_id?: number | null
        }
        Update: {
          created_at?: string
          id?: number
          keywords?: string | null
          question_id?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "question_keywords_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          }
        ]
      }
      question_subcategories: {
        Row: {
          id: number
          parent_id: number | null
          subcategory_name: string
        }
        ComputedFields: never
        Insert: {
          id?: number
          parent_id?: number | null
          subcategory_name: string
        }
        Update: {
          id?: number
          parent_id?: number | null
          subcategory_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "question_subcategories_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "question_subcategories"
            referencedColumns: ["id"]
          }
        ]
      }
      question_tag: {
        Row: {
          subcategory_id: number | null
          tag_id: number
          tag_name: string
        }
        ComputedFields: never
        Insert: {
          subcategory_id?: number | null
          tag_id?: number
          tag_name: string
        }
        Update: {
          subcategory_id?: number | null
          tag_id?: number
          tag_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "question_tag_subcategory_id_fkey"
            columns: ["subcategory_id"]
            isOneToOne: false
            referencedRelation: "question_subcategories"
            referencedColumns: ["id"]
          }
        ]
      }
      question_tags: {
        Row: {
          created_at: string | null
          question_id: number
          tag_id: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          question_id: number
          tag_id: number
        }
        Update: {
          created_at?: string | null
          question_id?: number
          tag_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "question_tags_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_tags_tag_id_fkey"
            columns: ["tag_id"]
            isOneToOne: false
            referencedRelation: "question_tag"
            referencedColumns: ["tag_id"]
          }
        ]
      }
      question_tags_demo: {
        Row: {
          question_id: number
          tag_id: number
        }
        ComputedFields: never
        Insert: {
          question_id: number
          tag_id: number
        }
        Update: {
          question_id?: number
          tag_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "question_tags_demo_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions_demo"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_tags_demo_tag_id_fkey"
            columns: ["tag_id"]
            isOneToOne: false
            referencedRelation: "question_tag"
            referencedColumns: ["tag_id"]
          }
        ]
      }
      questions: {
        Row: {
          author_id: string | null
          comment_count: number
          context: string | null
          created_at: string
          data: Json | null
          es_id: string | null
          flagged: boolean | null
          id: number
          img_url: string | null
          last_comment_date: string | null
          name: string | null
          pinned_comment_ids: number[]
          question: string | null
          question_formatted: string | null
          removed: boolean | null
          search_vector: unknown
          starter_rank: number | null
          tagged: boolean | null
          updated_at: string
          url: string | null
        }
        ComputedFields: never
        Insert: {
          author_id?: string | null
          comment_count?: number
          context?: string | null
          created_at?: string
          data?: Json | null
          es_id?: string | null
          flagged?: boolean | null
          id?: number
          img_url?: string | null
          last_comment_date?: string | null
          name?: string | null
          pinned_comment_ids?: number[]
          question?: string | null
          question_formatted?: string | null
          removed?: boolean | null
          search_vector?: unknown
          starter_rank?: number | null
          tagged?: boolean | null
          updated_at?: string
          url?: string | null
        }
        Update: {
          author_id?: string | null
          comment_count?: number
          context?: string | null
          created_at?: string
          data?: Json | null
          es_id?: string | null
          flagged?: boolean | null
          id?: number
          img_url?: string | null
          last_comment_date?: string | null
          name?: string | null
          pinned_comment_ids?: number[]
          question?: string | null
          question_formatted?: string | null
          removed?: boolean | null
          search_vector?: unknown
          starter_rank?: number | null
          tagged?: boolean | null
          updated_at?: string
          url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "questions_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "questions_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      questions_demo: {
        Row: {
          author_id: string | null
          comment_count: number | null
          context: string | null
          created_at: string
          data: Json | null
          es_id: string | null
          flagged: boolean | null
          id: number
          img_url: string | null
          name: string | null
          question: string | null
          question_formatted: string | null
          removed: boolean | null
          tagged: boolean | null
          updated_at: string
          url: string | null
        }
        ComputedFields: never
        Insert: {
          author_id?: string | null
          comment_count?: number | null
          context?: string | null
          created_at?: string
          data?: Json | null
          es_id?: string | null
          flagged?: boolean | null
          id?: number
          img_url?: string | null
          name?: string | null
          question?: string | null
          question_formatted?: string | null
          removed?: boolean | null
          tagged?: boolean | null
          updated_at?: string
          url?: string | null
        }
        Update: {
          author_id?: string | null
          comment_count?: number | null
          context?: string | null
          created_at?: string
          data?: Json | null
          es_id?: string | null
          flagged?: boolean | null
          id?: number
          img_url?: string | null
          name?: string | null
          question?: string | null
          question_formatted?: string | null
          removed?: boolean | null
          tagged?: boolean | null
          updated_at?: string
          url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "questions_demo_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles_demo"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "questions_demo_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "public_profiles_demo"
            referencedColumns: ["id"]
          }
        ]
      }
      reply_notification_outbox: {
        Row: {
          attempt_count: number
          available_at: string
          claimed_at: string | null
          created_at: string
          email_send_id: string | null
          error_category: string | null
          id: number
          provider_message_id: string | null
          question_id: number
          reply_comment_id: number
          return_token: string
          sent_at: string | null
          status: string
          subscription_id: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attempt_count?: number
          available_at?: string
          claimed_at?: string | null
          created_at?: string
          email_send_id?: string | null
          error_category?: string | null
          id?: number
          provider_message_id?: string | null
          question_id: number
          reply_comment_id: number
          return_token?: string
          sent_at?: string | null
          status?: string
          subscription_id: number
          updated_at?: string
        }
        Update: {
          attempt_count?: number
          available_at?: string
          claimed_at?: string | null
          created_at?: string
          email_send_id?: string | null
          error_category?: string | null
          id?: number
          provider_message_id?: string | null
          question_id?: number
          reply_comment_id?: number
          return_token?: string
          sent_at?: string | null
          status?: string
          subscription_id?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "reply_notification_outbox_email_send_id_fkey"
            columns: ["email_send_id"]
            isOneToOne: false
            referencedRelation: "email_sends"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reply_notification_outbox_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reply_notification_outbox_reply_comment_id_fkey"
            columns: ["reply_comment_id"]
            isOneToOne: false
            referencedRelation: "comments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reply_notification_outbox_subscription_id_fkey"
            columns: ["subscription_id"]
            isOneToOne: false
            referencedRelation: "comment_reply_subscriptions"
            referencedColumns: ["id"]
          }
        ]
      }
      scheduled_emails: {
        Row: {
          campaign_id: string | null
          claim_token: string | null
          created_at: string | null
          created_by: string | null
          draft_id: string | null
          emails_failed: number | null
          emails_sent: number | null
          error_log: Json | null
          html_content: string
          id: string
          processed_at: string | null
          processing_started_at: string | null
          recipients: NonNullable<Json>
          scheduled_for: string
          status: string | null
          subject: string
        }
        ComputedFields: never
        Insert: {
          campaign_id?: string | null
          claim_token?: string | null
          created_at?: string | null
          created_by?: string | null
          draft_id?: string | null
          emails_failed?: number | null
          emails_sent?: number | null
          error_log?: Json | null
          html_content: string
          id?: string
          processed_at?: string | null
          processing_started_at?: string | null
          recipients: NonNullable<Json>
          scheduled_for: string
          status?: string | null
          subject: string
        }
        Update: {
          campaign_id?: string | null
          claim_token?: string | null
          created_at?: string | null
          created_by?: string | null
          draft_id?: string | null
          emails_failed?: number | null
          emails_sent?: number | null
          error_log?: Json | null
          html_content?: string
          id?: string
          processed_at?: string | null
          processing_started_at?: string | null
          recipients?: NonNullable<Json>
          scheduled_for?: string
          status?: string | null
          subject?: string
        }
        Relationships: [
          {
            foreignKeyName: "scheduled_emails_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "email_campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scheduled_emails_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scheduled_emails_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scheduled_emails_draft_id_fkey"
            columns: ["draft_id"]
            isOneToOne: false
            referencedRelation: "email_drafts"
            referencedColumns: ["id"]
          }
        ]
      }
      signups: {
        Row: {
          created_at: string | null
          email: string | null
          first_acquisition_source: string | null
          first_entry_surface: string | null
          first_landing_path: string | null
          first_referrer_host: string | null
          first_touch_fingerprint: string | null
          first_visit_at: string | null
          id: number
          name: string | null
          unsubscribe_id: string | null
          unsubscribe_iv: string | null
          unsubscribed_date: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          email?: string | null
          first_acquisition_source?: string | null
          first_entry_surface?: string | null
          first_landing_path?: string | null
          first_referrer_host?: string | null
          first_touch_fingerprint?: string | null
          first_visit_at?: string | null
          id?: number
          name?: string | null
          unsubscribe_id?: string | null
          unsubscribe_iv?: string | null
          unsubscribed_date?: string | null
        }
        Update: {
          created_at?: string | null
          email?: string | null
          first_acquisition_source?: string | null
          first_entry_surface?: string | null
          first_landing_path?: string | null
          first_referrer_host?: string | null
          first_touch_fingerprint?: string | null
          first_visit_at?: string | null
          id?: number
          name?: string | null
          unsubscribe_id?: string | null
          unsubscribe_iv?: string | null
          unsubscribed_date?: string | null
        }
        Relationships: []
      }
      subscriptions: {
        Row: {
          created_at: string | null
          id: number
          question_id: number | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: number
          question_id?: number | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          id?: number
          question_id?: number | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subscriptions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subscriptions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      subscriptions_demo: {
        Row: {
          created_at: string | null
          id: number
          question_id: number | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: number
          question_id?: number | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          id?: number
          question_id?: number | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_demo_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions_demo"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subscriptions_demo_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles_demo"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subscriptions_demo_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles_demo"
            referencedColumns: ["id"]
          }
        ]
      }
      superlative_votes: {
        Row: {
          created_at: string
          fingerprint: string
          id: number
          kind: string
          picked_type: number | null
          reason: string | null
          trait: string
          updated_at: string
          user_id: string | null
          voter_type: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          fingerprint: string
          id?: never
          kind: string
          picked_type?: number | null
          reason?: string | null
          trait: string
          updated_at?: string
          user_id?: string | null
          voter_type?: number | null
        }
        Update: {
          created_at?: string
          fingerprint?: string
          id?: never
          kind?: string
          picked_type?: number | null
          reason?: string | null
          trait?: string
          updated_at?: string
          user_id?: string | null
          voter_type?: number | null
        }
        Relationships: []
      }
      talk_notes: {
        Row: {
          audio_mime: string | null
          audio_path: string | null
          audio_seconds: number | null
          body: string
          created_at: string
          details_submitted_at: string | null
          details_token: string
          email: string | null
          id: string
          input_mode: string
          ip_hash: string | null
          name: string | null
          referrer: string | null
          replied_at: string | null
          reply_audio_mime: string | null
          reply_audio_path: string | null
          reply_email_sent_at: string | null
          reply_text: string | null
          reply_token: string | null
          source_path: string | null
          status: string
          updated_at: string
          user_agent: string | null
          utm: Json | null
          viewed_at: string | null
          waitlist_id: string | null
          wants_session: boolean
        }
        ComputedFields: never
        Insert: {
          audio_mime?: string | null
          audio_path?: string | null
          audio_seconds?: number | null
          body: string
          created_at?: string
          details_submitted_at?: string | null
          details_token: string
          email?: string | null
          id?: string
          input_mode?: string
          ip_hash?: string | null
          name?: string | null
          referrer?: string | null
          replied_at?: string | null
          reply_audio_mime?: string | null
          reply_audio_path?: string | null
          reply_email_sent_at?: string | null
          reply_text?: string | null
          reply_token?: string | null
          source_path?: string | null
          status?: string
          updated_at?: string
          user_agent?: string | null
          utm?: Json | null
          viewed_at?: string | null
          waitlist_id?: string | null
          wants_session?: boolean
        }
        Update: {
          audio_mime?: string | null
          audio_path?: string | null
          audio_seconds?: number | null
          body?: string
          created_at?: string
          details_submitted_at?: string | null
          details_token?: string
          email?: string | null
          id?: string
          input_mode?: string
          ip_hash?: string | null
          name?: string | null
          referrer?: string | null
          replied_at?: string | null
          reply_audio_mime?: string | null
          reply_audio_path?: string | null
          reply_email_sent_at?: string | null
          reply_text?: string | null
          reply_token?: string | null
          source_path?: string | null
          status?: string
          updated_at?: string
          user_agent?: string | null
          utm?: Json | null
          viewed_at?: string | null
          waitlist_id?: string | null
          wants_session?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "talk_notes_waitlist_id_fkey"
            columns: ["waitlist_id"]
            isOneToOne: false
            referencedRelation: "coaching_waitlist"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "talk_notes_waitlist_id_fkey"
            columns: ["waitlist_id"]
            isOneToOne: false
            referencedRelation: "coaching_waitlist_view"
            referencedColumns: ["id"]
          }
        ]
      }
      telemetry_maintenance_state: {
        Row: {
          created_at: string
          last_run_at: string
          task_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          last_run_at?: string
          task_name: string
        }
        Update: {
          created_at?: string
          last_run_at?: string
          task_name?: string
        }
        Relationships: []
      }
      templates: {
        Row: {
          content_text: string
          created_at: string
          id: string
          purpose_description: string
          type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          content_text: string
          created_at?: string
          id?: string
          purpose_description: string
          type: string
          updated_at?: string
        }
        Update: {
          content_text?: string
          created_at?: string
          id?: string
          purpose_description?: string
          type?: string
          updated_at?: string
        }
        Relationships: []
      }
      use_demo_table: {
        Row: {
          id: number
          value: boolean | null
        }
        ComputedFields: never
        Insert: {
          id?: number
          value?: boolean | null
        }
        Update: {
          id?: number
          value?: boolean | null
        }
        Relationships: []
      }
      user_socials: {
        Row: {
          created_at: string | null
          facebook: string | null
          id: number
          instagram: string | null
          linkedin: string | null
          medium: string | null
          meetup: string | null
          quora: string | null
          reddit: string | null
          snapchat: string | null
          substack: string | null
          threads: string | null
          tiktok: string | null
          twitter: string | null
          updated_at: string | null
          youtube: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          facebook?: string | null
          id?: number
          instagram?: string | null
          linkedin?: string | null
          medium?: string | null
          meetup?: string | null
          quora?: string | null
          reddit?: string | null
          snapchat?: string | null
          substack?: string | null
          threads?: string | null
          tiktok?: string | null
          twitter?: string | null
          updated_at?: string | null
          youtube?: string | null
        }
        Update: {
          created_at?: string | null
          facebook?: string | null
          id?: number
          instagram?: string | null
          linkedin?: string | null
          medium?: string | null
          meetup?: string | null
          quora?: string | null
          reddit?: string | null
          snapchat?: string | null
          substack?: string | null
          threads?: string | null
          tiktok?: string | null
          twitter?: string | null
          updated_at?: string | null
          youtube?: string | null
        }
        Relationships: []
      }
      visitor_day_activity: {
        Row: {
          activity_date: string
          comment_count: number
          engaged_ms_total: number
          engaged_session_count: number
          fingerprint: string
          first_path: string | null
          last_path: string | null
          refreshed_at: string
          registration_count: number
          session_count: number
          signup_count: number
          visit_count: number
        }
        ComputedFields: never
        Insert: {
          activity_date: string
          comment_count?: number
          engaged_ms_total?: number
          engaged_session_count?: number
          fingerprint: string
          first_path?: string | null
          last_path?: string | null
          refreshed_at?: string
          registration_count?: number
          session_count?: number
          signup_count?: number
          visit_count?: number
        }
        Update: {
          activity_date?: string
          comment_count?: number
          engaged_ms_total?: number
          engaged_session_count?: number
          fingerprint?: string
          first_path?: string | null
          last_path?: string | null
          refreshed_at?: string
          registration_count?: number
          session_count?: number
          signup_count?: number
          visit_count?: number
        }
        Relationships: []
      }
      visitor_first_touch: {
        Row: {
          created_at: string
          fingerprint: string
          first_acquisition_source: string
          first_click_id_type: string | null
          first_click_id_value: string | null
          first_content_slug: string | null
          first_content_type: string
          first_entry_surface: string
          first_landing_query: string | null
          first_path: string
          first_path_group: string
          first_referrer_host: string | null
          first_utm_campaign: string | null
          first_utm_content: string | null
          first_utm_medium: string | null
          first_utm_source: string | null
          first_utm_term: string | null
          first_visit_at: string
          first_visit_date: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          fingerprint: string
          first_acquisition_source: string
          first_click_id_type?: string | null
          first_click_id_value?: string | null
          first_content_slug?: string | null
          first_content_type: string
          first_entry_surface: string
          first_landing_query?: string | null
          first_path: string
          first_path_group: string
          first_referrer_host?: string | null
          first_utm_campaign?: string | null
          first_utm_content?: string | null
          first_utm_medium?: string | null
          first_utm_source?: string | null
          first_utm_term?: string | null
          first_visit_at: string
          first_visit_date: string
        }
        Update: {
          created_at?: string
          fingerprint?: string
          first_acquisition_source?: string
          first_click_id_type?: string | null
          first_click_id_value?: string | null
          first_content_slug?: string | null
          first_content_type?: string
          first_entry_surface?: string
          first_landing_query?: string | null
          first_path?: string
          first_path_group?: string
          first_referrer_host?: string | null
          first_utm_campaign?: string | null
          first_utm_content?: string | null
          first_utm_medium?: string | null
          first_utm_source?: string | null
          first_utm_term?: string | null
          first_visit_at?: string
          first_visit_date?: string
        }
        Relationships: []
      }
      visitors: {
        Row: {
          created_at: string
          fingerprint: string
          id: number
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          fingerprint: string
          id?: number
          updated_at?: string | null
        }
        Update: {
          created_at?: string
          fingerprint?: string
          id?: number
          updated_at?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      coaching_waitlist_view: {
        Row: {
          created_at: string | null
          email: string
          enneagram_type: string | null
          id: string
          name: string
          session_goal: string | null
          source: string | null
          utm_campaign: string | null
          utm_content: string | null
          utm_medium: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      consulting_clients_overview: {
        Row: {
          completed_sessions: number | null
          created_at: string | null
          email: string
          enneagram_confirmed: boolean | null
          enneagram_type: number | null
          enneagram_wing: number | null
          first_session_at: string | null
          id: string
          initial_goal: string | null
          instinctual_variant: string | null
          last_session_at: string | null
          lifetime_value: number | null
          name: string
          next_session: string | null
          notes: string | null
          original_goal: string | null
          phone: string | null
          referral_source: string | null
          source: string | null
          status: string | null
          total_sessions: number | null
          tritype: string | null
          trust_layer: string | null
          updated_at: string | null
          waitlist_id: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      consulting_upcoming_sessions: {
        Row: {
          action_items: string | null
          agenda: string | null
          client_email: string
          client_id: string | null
          client_name: string
          client_trust_layer: string | null
          client_type: number | null
          created_at: string | null
          duration_minutes: number | null
          ended_at: string | null
          follow_up_needed: boolean | null
          follow_up_notes: string | null
          growth_indicators: string | null
          id: string
          key_insights: string | null
          meeting_link: string | null
          next_session_focus: string | null
          observed_patterns: string | null
          paid: boolean | null
          payment_date: string | null
          pre_session_notes: string | null
          price: number | null
          recording_link: string | null
          scheduled_at: string | null
          session_notes: string | null
          session_number: number
          session_type: string | null
          started_at: string | null
          status: string | null
          stress_indicators: string | null
          trust_layer_end: string | null
          trust_layer_start: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "consulting_sessions_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "consulting_clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "consulting_sessions_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "consulting_clients_overview"
            referencedColumns: ["id"]
          }
        ]
      }
      distinct_question_categories: {
        Row: {
          tag_id: number
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "question_category_tags_tag_id_fkey"
            columns: ["tag_id"]
            isOneToOne: false
            referencedRelation: "question_categories"
            referencedColumns: ["id"]
          }
        ]
      }
      distinct_question_tags: {
        Row: {
          tag_id: number
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "question_tags_tag_id_fkey"
            columns: ["tag_id"]
            isOneToOne: false
            referencedRelation: "question_tag"
            referencedColumns: ["tag_id"]
          }
        ]
      }
      distinct_question_tags_demo: {
        Row: {
          tag_id: number
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "question_tags_demo_tag_id_fkey"
            columns: ["tag_id"]
            isOneToOne: false
            referencedRelation: "question_tag"
            referencedColumns: ["tag_id"]
          }
        ]
      }
      email_cron_status: {
        Row: {
          api_endpoint: string
          enabled: boolean | null
          health_status: string | null
          last_run_at: string | null
          last_run_status: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          api_endpoint?: string | null
          enabled?: boolean | null
          health_status?: never
          last_run_at?: string | null
          last_run_status?: string | null
          updated_at?: string | null
        }
        Update: {
          api_endpoint?: string | null
          enabled?: boolean | null
          health_status?: never
          last_run_at?: string | null
          last_run_status?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      email_scheduled_pending: {
        Row: {
          created_at: string | null
          due_status: string | null
          id: string
          recipient_count: number | null
          scheduled_for: string
          status: string | null
          subject: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          due_status?: never
          id?: string | null
          recipient_count?: never
          scheduled_for?: string | null
          status?: string | null
          subject?: string | null
        }
        Update: {
          created_at?: string | null
          due_status?: never
          id?: string | null
          recipient_count?: never
          scheduled_for?: string | null
          status?: string | null
          subject?: string | null
        }
        Relationships: []
      }
      public_profiles: {
        Row: {
          avatar_url: string | null
          created_at: string | null
          enneagram: string | null
          external_id: string | null
          first_name: string | null
          id: string
          username: string | null
          website: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string | null
          enneagram?: string | null
          external_id?: string | null
          first_name?: string | null
          id?: string | null
          username?: string | null
          website?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string | null
          enneagram?: string | null
          external_id?: string | null
          first_name?: string | null
          id?: string | null
          username?: string | null
          website?: string | null
        }
        Relationships: []
      }
      public_profiles_demo: {
        Row: {
          avatar_url: string | null
          created_at: string | null
          enneagram: string | null
          external_id: string | null
          first_name: string | null
          id: string
          username: string | null
          website: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string | null
          enneagram?: string | null
          external_id?: string | null
          first_name?: string | null
          id?: string | null
          username?: string | null
          website?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string | null
          enneagram?: string | null
          external_id?: string | null
          first_name?: string | null
          id?: string | null
          username?: string | null
          website?: string | null
        }
        Relationships: []
      }
      v_all_blogs: {
        Row: {
          category: string | null
          description: string | null
          enneagram: number | null
          id: number | null
          lastmod: string | null
          published: boolean | null
          slug: string | null
          source: string | null
          tags: string[] | null
          title: string | null
          type: Json | null
        }
        ComputedFields: never
        Relationships: []
      }
    }
    Functions: {
      admin_engagement_trends_30_days: {
        Args: { p_demo_time?: boolean }
        Returns: {
          coaching: number
          comments_created: number
          days: string
          questions_asked: number
          signups: number
          user_signups: number
          visitors: number
          visitors_with_comments: number
        }[]
      }
      admin_engagement_trends_weekly_v2: {
        Args: { p_demo_time?: boolean; p_weeks?: number }
        Returns: {
          bookings: number
          consulting_sessions: number
          contributors: number
          human_comments: number
          human_visitors: number
          raw_bookings: number
          raw_comments: number
          raw_registrations: number
          raw_signups: number
          raw_visitors: number
          real_signups: number
          registrations: number
          returning_contributors: number
          returning_human_visitors: number
          talk_notes: number
          waitlist_adds: number
          week_start: string
        }[]
      }
      admin_sequence_step_metrics: {
        Args: { p_sequence_id: string }
        Returns: {
          step_number: number
          total_clicked: number
          total_opened: number
          total_sent: number
        }[]
      }
      analytics_effective_people_published_at: {
        Args: {
          p_created_at: string
          p_date: string
          p_first_published_at: string
          p_published_at: string
        }
        Returns: string
      }
      analytics_local_date: { Args: { p_ts: string }; Returns: string }
      analytics_normalize_content_slug: {
        Args: { p_slug: string }
        Returns: string
      }
      analytics_normalize_personality_path: {
        Args: {
          p_content_slug?: string
          p_content_type?: string
          p_path: string
        }
        Returns: string
      }
      analytics_percent_rank_less: {
        Args: { p_less_count: number; p_sample_count: number }
        Returns: number
      }
      analytics_personality_detail_slug: {
        Args: { p_path: string }
        Returns: string
      }
      analytics_scope_match: {
        Args: { p_content_type: string; p_path: string; p_scope: string }
        Returns: boolean
      }
      apply_question_topics: {
        Args: {
          p_classification?: Json
          p_question_id: number
          p_source: string
          p_topics: Json
        }
        Returns: Json
      }
      attach_profile_first_touch: {
        Args: { p_fingerprint: string; p_profile_id: string }
        Returns: boolean
      }
      attach_signup_first_touch: {
        Args: { p_fingerprint: string; p_signup_id: number }
        Returns: boolean
      }
      backfill_visitor_first_touch_from_page_analytics: {
        Args: { p_from?: string; p_to?: string }
        Returns: number
      }
      build_blogs_content_search_vector: {
        Args: {
          p_category: string
          p_content: string
          p_description: string
          p_headings: string[]
          p_tags: string[]
          p_title: string
          p_type: string[]
        }
        Returns: unknown
      }
      build_blogs_famous_people_search_vector: {
        Args: {
          p_category: string
          p_content: string
          p_description: string
          p_person: string
          p_persona_title: string
          p_tags: string[]
          p_title: string
          p_type: Json
        }
        Returns: unknown
      }
      build_question_search_vector: {
        Args: {
          p_context: string
          p_question: string
          p_question_formatted: string
          p_question_id: number
        }
        Returns: unknown
      }
      can_see_comments: {
        Args: { questionid: number; userid: string; userip: string }
        Returns: boolean
      }
      can_see_comments_2: {
        Args: { questionid: number; userfingerprint: string; userid: string }
        Returns: boolean
      }
      can_see_comments_3: {
        Args: { questionid: number; userfingerprint: string; userid: string }
        Returns: boolean
      }
      check_comment_rate_limit: {
        Args: {
          p_fingerprint: string
          p_ip: string
          p_max_comments?: number
          p_window_seconds?: number
        }
        Returns: boolean
      }
      claim_account_reply_notification_emails: {
        Args: { p_limit?: number }
        Returns: {
          actor_enneagram: string
          attempt_count: number
          email_replies: boolean
          notification_id: number
          question_id: number
          question_text: string
          question_url: string
          recipient_email: string
          recipient_first_name: string
          recipient_id: string
          reply_comment_id: number
          reply_text: string
          subject_comment_id: number
          subject_text: string
        }[]
      }
      claim_due_scheduled_emails: {
        Args: { p_limit?: number }
        Returns: {
          campaign_id: string | null
          claim_token: string | null
          created_at: string | null
          created_by: string | null
          draft_id: string | null
          emails_failed: number | null
          emails_sent: number | null
          error_log: Json | null
          html_content: string
          id: string
          processed_at: string | null
          processing_started_at: string | null
          recipients: NonNullable<Json>
          scheduled_for: string
          status: string | null
          subject: string
        }[]
        SetofOptions: {
          from: "*"
          to: "scheduled_emails"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      claim_pending_sequence_sends: {
        Args: { p_limit?: number }
        Returns: {
          enneagram: string
          enrolled_at: string
          enrollment_id: string
          html_content: string
          plain_text: string
          recipient_created_at: string
          recipient_email: string
          recipient_name: string
          recipient_source: string
          recipient_source_id: string
          sequence_key: string
          step_number: number
          subject: string
          user_id: string
        }[]
      }
      claim_reply_notification_outbox: {
        Args: { p_limit?: number }
        Returns: {
          attempt_count: number
          comment_id: number
          email_send_id: string
          management_token: string
          outbox_id: number
          question_id: number
          question_url: string
          recipient_email: string
          reply_comment_id: number
          return_token: string
          subscription_id: number
          tracking_id: string
        }[]
      }
      claim_specific_sequence_send: {
        Args: { p_enrollment_id: string }
        Returns: {
          enneagram: string
          enrolled_at: string
          enrollment_id: string
          html_content: string
          plain_text: string
          recipient_created_at: string
          recipient_email: string
          recipient_name: string
          recipient_source: string
          recipient_source_id: string
          sequence_key: string
          step_number: number
          subject: string
          user_id: string
        }[]
      }
      claim_telemetry_cleanup_slot: {
        Args: { p_min_interval?: string; p_now?: string; p_task_name: string }
        Returns: boolean
      }
      cleanup_blogs_famous_people_history: {
        Args: { p_famous_people_id: number; p_keep_count?: number }
        Returns: undefined
      }
      cleanup_site_telemetry: { Args: { p_now?: string }; Returns: Json }
      comments_last_30_days: {
        Args: Record<PropertyKey, never>
        Returns: {
          days: string
          number_modified: number
          number_of_comments: number
        }[]
      }
      complete_reply_notification_delivery: {
        Args: {
          p_email_send_id: string
          p_outbox_id: number
          p_provider_message_id: string
        }
        Returns: Json
      }
      complete_sequence_send: {
        Args: { p_email_send_id?: string; p_enrollment_id: string }
        Returns: undefined
      }
      consume_api_rate_limit: {
        Args: {
          p_bucket: string
          p_subject_hash: string
          p_window_seconds: number
        }
        Returns: number
      }
      control_question_feature_run: {
        Args: { p_action: string; p_extension_days?: number; p_run_id: number }
        Returns: undefined
      }
      count_email_dashboard_users: {
        Args: { p_search?: string; p_source?: string }
        Returns: number
      }
      create_comment_atomic: {
        Args: {
          p_author_id: string
          p_comment: string
          p_es_id?: string
          p_fingerprint: string
          p_ip: string
          p_parent_id: number
          p_parent_type: string
        }
        Returns: Json
      }
      create_comment_reply_subscription: {
        Args: {
          p_comment_id: number
          p_email: string
          p_fingerprint: string
          p_question_id: number
        }
        Returns: Json
      }
      create_reply_notification_tracking: {
        Args: {
          p_html_content: string
          p_outbox_id: number
          p_plain_text_content: string
          p_subject: string
        }
        Returns: Json
      }
      daily_questions_stats: {
        Args: Record<PropertyKey, never>
        Returns: {
          created_at: string
          id: number
          number_modified: number
          number_of_comments: number
          number_of_comments_today: number
          question: string
          url: string
          user_email: string
          user_external_id: string
        }[]
      }
      decrement_like_count: { Args: { comment_id: number }; Returns: undefined }
      enqueue_notification: {
        Args: {
          p_actor_enneagram: string
          p_comment_id: number
          p_kind: string
          p_question_id: number
          p_recipient_id: string
          p_source_id: number
          p_subject_comment_id: number
        }
        Returns: undefined
      }
      enroll_user_in_sequence: {
        Args: {
          p_email: string
          p_recipient_source?: string
          p_recipient_source_id?: string
          p_sequence_key: string
          p_user_id: string
        }
        Returns: string
      }
      exit_email_from_sequence: {
        Args: { p_email: string; p_reason: string; p_sequence_key: string }
        Returns: number
      }
      exit_user_from_sequence: {
        Args: { p_reason: string; p_sequence_key: string; p_user_id: string }
        Returns: number
      }
      fail_reply_notification_delivery: {
        Args: {
          p_email_send_id: string
          p_error_category: string
          p_outbox_id: number
          p_provider_attempted: boolean
          p_retry_safe: boolean
        }
        Returns: Json
      }
      get_10_question_tags: {
        Args: Record<PropertyKey, never>
        Returns: {
          author_id: string
          comment_count: number
          created_at: string
          es_id: string
          id: number
          img_url: string
          question: string
          question_formatted: string
          question_id: number
          removed: boolean
          rn: number
          subcategory_id: number
          tag_id: number
          tag_name: string
          updated_at: string
          url: string
        }[]
      }
      get_acquisition_mix_by_week: {
        Args: { p_entry_surface?: string; p_from?: string; p_to?: string }
        Returns: {
          acquisition_source: string
          cohort_week: string
          new_visitors: number
        }[]
      }
      get_admin_consulting_dashboard_summary: {
        Args: Record<PropertyKey, never>
        Returns: {
          active_clients: number
          pending_intakes: number
          status_counts: Json
          total_clients: number
          type_distribution: Json
          waitlist_count: number
        }[]
      }
      get_admin_dashboard_snapshot: {
        Args: Record<PropertyKey, never>
        Returns: {
          key: string
          payload: Json
          refreshed_at: string
        }[]
      }
      get_admin_enneagram_distribution: {
        Args: { p_demo_time?: boolean }
        Returns: {
          enneagram: string
          user_count: number
        }[]
      }
      get_admin_question_category_rollup: {
        Args: Record<PropertyKey, never>
        Returns: {
          category_name: string
          direct_question_count: number
          id: number
          intro_generated_at: string
          intro_reviewed_at: string
          intro_source: string
          intro_status: string
          intro_updated_at: string
          level: number
          parent_id: number
          slug: string
          subtree_question_count: number
        }[]
      }
      get_admin_retention_summary: {
        Args: { p_anchor_date?: string }
        Returns: Json
      }
      get_admin_users_page: {
        Args: {
          p_filter?: string
          p_limit?: number
          p_offset?: number
          p_search?: string
          p_sort_by?: string
          p_sort_direction?: string
        }
        Returns: {
          admin: boolean
          aud: string
          confirmation_sent_at: string
          confirmed_at: string
          created_at: string
          email: string
          enneagram: string
          external_id: string
          first_name: string
          id: string
          invited_at: string
          last_name: string
          last_sign_in_at: string
          phone: string
          role: string
          total_rows: number
          username: string
        }[]
      }
      get_all_users: {
        Args: Record<PropertyKey, never>
        Returns: {
          admin: boolean
          aud: string
          confirmation_sent_at: string
          confirmed_at: string
          created_at: string
          email: string
          enneagram: string
          external_id: string
          first_name: string
          id: string
          invited_at: string
          last_name: string
          last_sign_in_at: string
          phone: string
          role: string
          username: string
        }[]
      }
      get_categories: {
        Args: Record<PropertyKey, never>
        Returns: {
          question_count: number
          tag_name: string
          tagid: number
        }[]
      }
      get_category_children_structure: {
        Args: { input_category_name: string }
        Returns: Json
      }
      get_category_hierarchy: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_category_parent_structure: {
        Args: { input_category_name: string }
        Returns: Json
      }
      get_category_questions: {
        Args: { slug: string }
        Returns: {
          author_id: string
          comment_count: number
          created_at: string
          es_id: string
          id: number
          img_url: string
          question: string
          question_formatted: string
          updated_at: string
          url: string
        }[]
      }
      get_children: { Args: { parent_id: number }; Returns: Json }
      get_cohort_retention_curve: {
        Args: {
          p_acquisition_source?: string
          p_entry_surface?: string
          p_from?: string
          p_to?: string
        }
        Returns: {
          avg_engaged_minutes_within_d7: number
          cohort_week: string
          cohort_week_end: string
          comment_rate_denominator: number
          comment_rate_pct: number
          commented_within_d7: number
          is_mature_d1: boolean
          is_mature_d14: boolean
          is_mature_d3: boolean
          is_mature_d30: boolean
          is_mature_d7: boolean
          is_mature_within_d7: boolean
          new_visitors: number
          registered_within_d7: number
          registration_rate_denominator: number
          registration_rate_pct: number
          retained_d1: number
          retained_d1_denominator: number
          retained_d1_pct: number
          retained_d14: number
          retained_d14_denominator: number
          retained_d14_pct: number
          retained_d3: number
          retained_d3_denominator: number
          retained_d3_pct: number
          retained_d30: number
          retained_d30_denominator: number
          retained_d30_pct: number
          retained_d7: number
          retained_d7_denominator: number
          retained_d7_pct: number
          signed_up_within_d7: number
          signup_rate_denominator: number
          signup_rate_pct: number
        }[]
      }
      get_content_release_demand_metrics: {
        Args: Record<PropertyKey, never>
        Returns: {
          direct_unique: number
          engaged_external_unique: number
          engaged_external_visits: number
          engaged_ms_sum: number
          external_unique: number
          external_views: number
          internal_views: number
          published_at: string
          scroll_sum: number
          search_unique: number
          slug: string
          source_counts: Json
          unique_visitors: number
          views: number
          window_days: number
        }[]
      }
      get_content_release_event_impact: {
        Args: { p_days_after?: number; p_days_before?: number; p_slug: string }
        Returns: {
          avg_daily_after: number
          avg_daily_before: number
          content_slug: string
          content_type: string
          days_after: number
          days_before: number
          event_at: string
          event_type: string
          id: number
          lift_pct: number
          lift_views: number
          metadata: Json
          path: string
          source: string
          unique_after: number
          unique_before: number
          views_after: number
          views_before: number
        }[]
      }
      get_content_release_growth_curve: {
        Args: { p_days?: number; p_slug: string }
        Returns: {
          cumulative_unique_visitors: number
          cumulative_visits: number
          day_date: string
          day_number: number
          unique_visitors: number
          visits: number
        }[]
      }
      get_content_release_performance: {
        Args: { p_from_date?: string; p_limit?: number; p_to_date?: string }
        Returns: {
          avg_scroll_pct: number
          avg_time_on_page_ms: number
          benchmark_basis: string
          benchmark_sample_size: number
          benchmark_score: number
          bounce_rate: number
          decay_rate_after_spike: number
          first_view_at: string
          growth_slope_7d: number
          id: number
          median_time_on_page_ms: number
          minutes_to_first_view: number
          path: string
          performance_band: string
          published_at: string
          release_stage: string
          slug: string
          title: string
          total_unique_visitors: number
          total_views: number
          unique_24h: number
          unique_30d: number
          unique_7d: number
          views_1h: number
          views_24h: number
          views_24h_percentile: number
          views_30d: number
          views_30d_percentile: number
          views_6h: number
          views_7d: number
          views_7d_percentile: number
        }[]
      }
      get_current_homepage_feature: {
        Args: Record<PropertyKey, never>
        Returns: {
          ends_at: string
          is_fallback: boolean
          qualified_unique_impressions: number
          question_id: number
          question_text: string
          question_url: string
          run_id: number
          selection_mode: string
          started_at: string
          target_unique_impressions: number
        }[]
      }
      get_email_analytics: {
        Args: {
          p_campaign_id?: string
          p_from_date?: string
          p_to_date?: string
        }
        Returns: Json
      }
      get_email_dashboard_users: {
        Args: {
          p_limit?: number
          p_offset?: number
          p_search?: string
          p_source?: string
        }
        Returns: {
          created_at: string
          email: string
          enneagram: string
          id: string
          name: string
          source: string
          unsubscribed: boolean
        }[]
      }
      get_enneagram_type_prompt_send_guard: {
        Args: { p_email: string; p_user_id: string }
        Returns: Json
      }
      get_entry_surface_overview: {
        Args: { p_acquisition_source?: string; p_from?: string; p_to?: string }
        Returns: {
          avg_engaged_minutes_within_d7: number
          comment_rate_denominator: number
          comment_rate_pct: number
          commented_within_d7: number
          entry_surface: string
          new_visitors: number
          registered_within_d7: number
          registration_rate_denominator: number
          registration_rate_pct: number
          retained_d1: number
          retained_d1_denominator: number
          retained_d1_pct: number
          retained_d30: number
          retained_d30_denominator: number
          retained_d30_pct: number
          retained_d7: number
          retained_d7_denominator: number
          retained_d7_pct: number
          signed_up_within_d7: number
          signup_rate_denominator: number
          signup_rate_pct: number
        }[]
      }
      get_first_session_next_paths: {
        Args: {
          p_acquisition_source?: string
          p_entry_surface?: string
          p_from?: string
          p_limit?: number
          p_to?: string
        }
        Returns: {
          avg_engaged_ms: number
          next_path: string
          share_pct: number
          visitor_count: number
        }[]
      }
      get_host_digest_candidates: {
        Args: { p_host_user_id: string; p_limit?: number; p_since: string }
        Returns: {
          author_type_key: string
          comment_id: number
          comment_text: string
          created_at: string
          is_anonymous: boolean
          low_effort: boolean
          parent_comment_text: string
          question_id: number
          question_text: string
          question_url: string
        }[]
      }
      get_notification_feed: {
        Args: { p_limit?: number }
        Returns: {
          actor_enneagram: string
          comment_excerpt: string
          created_at: string
          id: number
          kind: string
          question_id: number
          question_text: string
          question_url: string
          read_at: string
        }[]
      }
      get_page_analytics_overview: {
        Args: { p_from_date?: string; p_scope?: string; p_to_date?: string }
        Returns: Json
      }
      get_page_analytics_page_timeseries: {
        Args: {
          p_from_date?: string
          p_path: string
          p_scope?: string
          p_to_date?: string
        }
        Returns: {
          avg_time_on_page_ms: number
          day: string
          unique_visitors: number
          visits: number
        }[]
      }
      get_page_analytics_pages: {
        Args: {
          p_from_date?: string
          p_limit?: number
          p_offset?: number
          p_scope?: string
          p_search?: string
          p_to_date?: string
        }
        Returns: {
          anonymous_visits: number
          authenticated_visits: number
          avg_time_on_page_ms: number
          bounce_rate: number
          content_type: string
          median_time_on_page_ms: number
          path: string
          path_group: string
          total_rows: number
          unique_visitors: number
          visits: number
        }[]
      }
      get_page_analytics_pages_by_duration: {
        Args: {
          p_from_date?: string
          p_limit?: number
          p_min_visits?: number
          p_scope?: string
          p_to_date?: string
        }
        Returns: {
          anonymous_visits: number
          authenticated_visits: number
          avg_time_on_page_ms: number
          bounce_rate: number
          content_type: string
          median_time_on_page_ms: number
          path: string
          path_group: string
          unique_visitors: number
          visits: number
        }[]
      }
      get_page_analytics_pages_sorted: {
        Args: {
          p_from_date?: string
          p_limit?: number
          p_offset?: number
          p_scope?: string
          p_search?: string
          p_sort_by?: string
          p_sort_dir?: string
          p_to_date?: string
        }
        Returns: {
          anonymous_visits: number
          authenticated_visits: number
          avg_time_on_page_ms: number
          bounce_rate: number
          content_type: string
          median_time_on_page_ms: number
          path: string
          path_group: string
          total_rows: number
          unique_visitors: number
          visits: number
        }[]
      }
      get_page_analytics_pages_sorted_windowed: {
        Args: {
          p_from_ts?: string
          p_limit?: number
          p_offset?: number
          p_scope?: string
          p_search?: string
          p_sort_by?: string
          p_sort_dir?: string
          p_to_ts?: string
        }
        Returns: {
          anonymous_visits: number
          authenticated_visits: number
          avg_time_on_page_ms: number
          bounce_rate: number
          content_type: string
          median_time_on_page_ms: number
          path: string
          path_group: string
          total_rows: number
          unique_visitors: number
          visits: number
        }[]
      }
      get_page_analytics_timeseries: {
        Args: { p_from_date?: string; p_scope?: string; p_to_date?: string }
        Returns: {
          anonymous_visits: number
          authenticated_visits: number
          avg_time_on_page_ms: number
          day: string
          unique_visitors: number
          visits: number
        }[]
      }
      get_page_analytics_timing_heatmap: {
        Args: { p_from_date?: string; p_scope?: string; p_to_date?: string }
        Returns: {
          avg_time_on_page_ms: number
          local_dow: number
          local_hour: number
          unique_visitors: number
          visits: number
        }[]
      }
      get_page_analytics_top_pages_timeseries: {
        Args: {
          p_from_date?: string
          p_scope?: string
          p_to_date?: string
          p_top_n?: number
        }
        Returns: {
          day: string
          path: string
          path_group: string
          visits: number
        }[]
      }
      get_page_analytics_trending_pages: {
        Args: {
          p_anchor_ts?: string
          p_baseline_days?: number
          p_limit?: number
          p_min_unique?: number
          p_min_visits?: number
          p_scope?: string
        }
        Returns: {
          avg_time_on_page_ms: number
          baseline_avg_unique_visitors: number
          baseline_avg_visits: number
          bounce_rate: number
          confidence: string
          content_type: string
          current_unique_visitors: number
          current_visits: number
          is_low_unique: boolean
          lift_unique_visitors: number
          lift_visits: number
          median_time_on_page_ms: number
          path: string
          path_group: string
          ratio_visits: number
          top_referrers: Json
          top_sources: Json
          trend_score: number
        }[]
      }
      get_project_full: {
        Args: { p_actor_id: string; p_project_id: string }
        Returns: Json
      }
      get_question_take_data: {
        Args: {
          p_before?: string
          p_before_id?: number
          p_fingerprint?: string
          p_host_user_id?: string
          p_limit?: number
          p_question_id: number
          p_viewer_id?: string
        }
        Returns: Json
      }
      get_question_take_ranking: {
        Args: { p_host_user_id: string; p_question_id: number }
        Returns: {
          below_floor: boolean
          id: number
          likes: number
          quality: number
          rank: number
          replies: number
          round: number
          views: number
        }[]
      }
      get_questions_by_category: {
        Args: { p_category_id: number; p_limit?: number; p_offset?: number }
        Returns: {
          author_id: string
          comment_count: number
          created_at: string
          es_id: string
          id: number
          question: string
          question_formatted: string
          tag_name: string
          url: string
        }[]
      }
      get_questions_page_data: {
        Args: {
          p_category_id?: number
          p_limit?: number
          p_offset?: number
          p_user_id?: string
        }
        Returns: Json
      }
      get_reactivation_candidate_summary: {
        Args: { p_buckets?: string[]; p_limit?: number }
        Returns: Json
      }
      get_recent_people_by_type: {
        Args: { people_per_type?: number }
        Returns: {
          enneagram: string
          lastmod: string
          person: string
          persona_title: string
        }[]
      }
      get_related_blogs_for_question: {
        Args: { limit_count?: number; question_id_input: number }
        Returns: {
          description: string
          relevance: number
          slug: string
          source: string
          title: string
          url: string
        }[]
      }
      get_reply_notification_analytics_context: {
        Args: { p_tracking_id: string }
        Returns: Json
      }
      get_reply_notification_return_context: {
        Args: { p_return_token: string }
        Returns: Json
      }
      get_source_overview: {
        Args: { p_entry_surface?: string; p_from?: string; p_to?: string }
        Returns: {
          acquisition_source: string
          avg_engaged_minutes_within_d7: number
          comment_rate_denominator: number
          comment_rate_pct: number
          commented_within_d7: number
          new_visitors: number
          registered_within_d7: number
          registration_rate_denominator: number
          registration_rate_pct: number
          retained_d7: number
          retained_d7_denominator: number
          retained_d7_pct: number
          signed_up_within_d7: number
          signup_rate_denominator: number
          signup_rate_pct: number
        }[]
      }
      get_suppressed_emails: {
        Args: { p_emails: string[] }
        Returns: {
          email: string
        }[]
      }
      get_unread_notification_count: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      get_user_question_comments2: {
        Args: { authorid: string }
        Returns: {
          author_id: string
          comment: string
          comment_count: number
          created_at: string
          es_id: string
          fingerprint: string
          id: number
          ip: string
          like_count: number
          parent_id: number
          parent_type: string
          question: string
          question_formatted: string
          url: string
        }[]
      }
      increment_clicks: { Args: { link_id: number }; Returns: undefined }
      increment_comment_count: {
        Args: { comment_parent_id: number }
        Returns: undefined
      }
      increment_comment_views: {
        Args: {
          p_comment_ids: number[]
          p_fingerprint?: string
          p_question_id: number
          p_viewer_id?: string
        }
        Returns: number
      }
      increment_like_count: { Args: { comment_id: number }; Returns: undefined }
      increment_link_hit: { Args: { link_id: number }; Returns: undefined }
      insert_daily_row: { Args: Record<PropertyKey, never>; Returns: undefined }
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_analytics_utility_path: { Args: { p_path: string }; Returns: boolean }
      is_likely_bot_visit: {
        Args: {
          p_engaged_ms: number
          p_max_scroll_pct: number
          p_referrer_host: string
          p_user_id: string
        }
        Returns: boolean
      }
      is_question_chorus_ready: {
        Args: { p_question_id: number }
        Returns: boolean
      }
      jsonb_array_to_text: { Args: { arr: Json }; Returns: string }
      mark_account_reply_notification_email: {
        Args: { p_error?: string; p_notification_id: number; p_status: string }
        Returns: string
      }
      mark_emails_ready_for_processing: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      mark_notifications_read: { Args: { p_ids?: number[] }; Returns: number }
      markdown_heading_search_text: {
        Args: { p_content: string }
        Returns: string
      }
      normalize_acquisition_source: {
        Args: {
          p_click_id_type?: string
          p_referrer_host?: string
          p_utm_medium?: string
          p_utm_source?: string
        }
        Returns: string
      }
      normalize_email_text: { Args: { p_email: string }; Returns: string }
      normalize_entry_surface: {
        Args: { p_content_type: string; p_path: string }
        Returns: string
      }
      notification_actor_type: {
        Args: { p_author_id: string }
        Returns: string
      }
      notification_kind_enabled: {
        Args: { p_kind: string; p_user_id: string }
        Returns: boolean
      }
      notification_root_question_id: {
        Args: { p_comment_id: number }
        Returns: number
      }
      parse_json_with_escapes: { Args: { json_text: string }; Returns: Json }
      post_host_reply: {
        Args: {
          p_draft_id: number
          p_host_user_id: string
          p_ip?: string
          p_text: string
        }
        Returns: number
      }
      prepare_reply_notification_delivery: {
        Args: { p_outbox_id: number }
        Returns: Json
      }
      process_email_provider_event: {
        Args: {
          p_event_id: string
          p_event_type: string
          p_occurred_at: string
          p_payload: Json
          p_provider: string
          p_provider_message_id: string
        }
        Returns: Json
      }
      process_scheduled_emails: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      promote_waitlist_to_client: {
        Args: { waitlist_id_input: string }
        Returns: string
      }
      prune_api_rate_limit_events: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      qualify_pending_email_clicks: {
        Args: { p_limit?: number; p_min_age?: string }
        Returns: Json
      }
      question_category_display_text: {
        Args: { p_question_id: number }
        Returns: string
      }
      question_category_search_text: {
        Args: { p_question_id: number }
        Returns: string
      }
      question_with_comments:
        | {
            Args: Record<PropertyKey, never>
            Returns: {
              author_id: string | null
              comment_count: number
              context: string | null
              created_at: string
              data: Json | null
              es_id: string | null
              flagged: boolean | null
              id: number
              img_url: string | null
              last_comment_date: string | null
              name: string | null
              pinned_comment_ids: number[]
              question: string | null
              question_formatted: string | null
              removed: boolean | null
              search_vector: unknown
              starter_rank: number | null
              tagged: boolean | null
              updated_at: string
              url: string | null
            }[]
            SetofOptions: {
              from: "*"
              to: "questions"
              isOneToOne: false
              isSetofReturn: true
            }
          }
        | {
            Args: { url: string }
            Returns: {
              author_id: string | null
              comment_count: number
              context: string | null
              created_at: string
              data: Json | null
              es_id: string | null
              flagged: boolean | null
              id: number
              img_url: string | null
              last_comment_date: string | null
              name: string | null
              pinned_comment_ids: number[]
              question: string | null
              question_formatted: string | null
              removed: boolean | null
              search_vector: unknown
              starter_rank: number | null
              tagged: boolean | null
              updated_at: string
              url: string | null
            }[]
            SetofOptions: {
              from: "*"
              to: "questions"
              isOneToOne: false
              isSetofReturn: true
            }
          }
      record_content_access_event: {
        Args: {
          p_actor_key: string
          p_actor_name: string
          p_actor_type: string
          p_path: string
          p_request_kind?: string
          p_requested_at?: string
        }
        Returns: {
          total_10m: number
          total_1h: number
          total_24h: number
          unique_10m: number
          unique_1h: number
          unique_24h: number
        }[]
      }
      record_content_release_event: {
        Args: {
          p_content_slug: string
          p_content_type: string
          p_event_at?: string
          p_event_type: string
          p_metadata?: Json
          p_path?: string
          p_source?: string
        }
        Returns: number
      }
      record_enneagram_test_progress: {
        Args: {
          p_attempt_key: string
          p_backs: number
          p_came_from: string
          p_device: string
          p_fingerprint: string
          p_restarts: number
          p_resumed: boolean
          p_screen: string
          p_screen_ms: Json
          p_seq: number
          p_signed_in: boolean
          p_source: string
          p_started: boolean
        }
        Returns: undefined
      }
      record_give_first_event: {
        Args: {
          p_event_type: string
          p_fingerprint: string
          p_path?: string
          p_question_id: number
          p_user_id?: string
        }
        Returns: undefined
      }
      record_page_analytics_ping: {
        Args: {
          p_ended_at?: string
          p_engaged_ms_delta?: number
          p_is_exit?: boolean
          p_max_scroll_pct?: number
          p_visit_key: string
        }
        Returns: boolean
      }
      record_question_feature_impression: {
        Args: {
          p_fingerprint_hash: string
          p_question_id: number
          p_run_id: number
        }
        Returns: boolean
      }
      record_visitor_first_touch: {
        Args: {
          p_click_id_type?: string
          p_click_id_value?: string
          p_content_slug: string
          p_content_type: string
          p_fingerprint: string
          p_landing_query?: string
          p_path: string
          p_path_group: string
          p_referrer_host: string
          p_utm_campaign?: string
          p_utm_content?: string
          p_utm_medium?: string
          p_utm_source?: string
          p_utm_term?: string
          p_visit_started_at?: string
        }
        Returns: undefined
      }
      refresh_content_analytics_daily: {
        Args: { p_content_type?: string; p_from?: string; p_to?: string }
        Returns: number
      }
      refresh_daily_visitor_cohorts: {
        Args: { p_from?: string; p_to?: string }
        Returns: number
      }
      refresh_question_search_vector: {
        Args: { p_question_id: number }
        Returns: undefined
      }
      refresh_retention_rollups: {
        Args: { p_from?: string; p_to?: string }
        Returns: Json
      }
      refresh_visitor_day_activity: {
        Args: { p_from?: string; p_to?: string }
        Returns: number
      }
      reprocess_email_provider_events: {
        Args: { p_limit?: number }
        Returns: Json
      }
      reset_question_comment_views: {
        Args: { p_actor_id: string; p_question_id: number }
        Returns: number
      }
      retry_or_fail_sequence_send: {
        Args: { p_enrollment_id: string; p_error: string }
        Returns: undefined
      }
      search_all_blogs: {
        Args: {
          filter_category?: string
          filter_enneagram?: number
          filter_type?: string
          result_limit?: number
          result_offset?: number
          search_query: string
        }
        Returns: {
          category: string
          description: string
          enneagram: number
          id: number
          lastmod: string
          rank: number
          slug: string
          source: string
          tags: string[]
          title: string
          type: Json
        }[]
      }
      search_questions: {
        Args: {
          result_limit?: number
          result_offset?: number
          search_query: string
        }
        Returns: {
          category_names: string
          comment_count: number
          context: string
          created_at: string
          headline: string
          id: number
          question: string
          question_formatted: string
          rank: number
          updated_at: string
          url: string
        }[]
      }
      set_admin_status_safely: {
        Args: { p_is_admin: boolean; p_target_user_id: string }
        Returns: {
          admin: boolean
          email: string
          id: string
        }[]
      }
      set_email_replies_preference: {
        Args: { p_enabled: boolean; p_user_id: string }
        Returns: undefined
      }
      set_homepage_fallback_question: {
        Args: { p_question_id: number; p_updated_by?: string }
        Returns: undefined
      }
      set_question_curation: {
        Args: {
          p_pinned_comment_ids?: number[]
          p_question_id: number
          p_starter_rank?: number
        }
        Returns: Json
      }
      skip_host_reply: { Args: { p_draft_id: number }; Returns: string }
      slugify_question_category_name: {
        Args: { value: string }
        Returns: string
      }
      start_question_feature_run: {
        Args: {
          p_created_by?: string
          p_max_duration_days?: number
          p_operator_notes?: string
          p_question_id: number
          p_reason_selected: string
          p_selection_mode?: string
          p_target_unique_impressions?: number
        }
        Returns: number
      }
      superlative_vote_summary: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      sync_question_taxonomy: {
        Args: { p_topics: Json }
        Returns: {
          action: string
          category_id: number
          slug: string
          topic_key: string
        }[]
      }
      text_array_search_text: { Args: { p_values: string[] }; Returns: string }
      track_email_event: {
        Args: {
          p_classification?: string
          p_classification_reason?: string
          p_classifier_version?: string
          p_event_type: string
          p_ip_address?: string
          p_link_url?: string
          p_tracking_id: string
          p_user_agent?: string
        }
        Returns: boolean
      }
      track_email_unsubscribe: {
        Args: {
          p_ip_address?: string
          p_tracking_id: string
          p_user_agent?: string
        }
        Returns: string
      }
      typeahead_blog_search: {
        Args: { result_limit?: number; search_query: string }
        Returns: {
          category: string
          enneagram: number
          headline: string
          id: number
          rank: number
          slug: string
          source: string
          title: string
        }[]
      }
      typeahead_question_search: {
        Args: { result_limit?: number; search_query: string }
        Returns: {
          comment_count: number
          headline: string
          id: number
          question: string
          question_formatted: string
          rank: number
          url: string
        }[]
      }
      unsubscribe_comment_reply_subscription: {
        Args: { p_management_token: string }
        Returns: Json
      }
      unsubscribe_email_direct: {
        Args: {
          p_email: string
          p_reason?: string
          p_source?: string
          p_source_id?: string
        }
        Returns: string
      }
      update_blogs_famous_people_if_unchanged: {
        Args: {
          p_expected_content_hash: string
          p_expected_managed: Json
          p_id: number
          p_patch: Json
        }
        Returns: {
          author: string | null
          birth_date: string | null
          birth_place: string | null
          category: string | null
          changefreq: string | null
          chorus_question: string | null
          chorus_question_url: string | null
          citations: string[] | null
          content: string | null
          content_quality: Json | null
          created_at: string
          date: string | null
          description: string | null
          enneagram: string | null
          faqs: Json | null
          first_published_at: string | null
          id: number
          imdb_id: string | null
          instagram: string | null
          jsonld_snippet: Json | null
          keywords: string[] | null
          knows_about: string[] | null
          lastmod: string | null
          loc: string | null
          meta_title: string | null
          nationality: string | null
          occupation: string[] | null
          person: string | null
          persona_title: string | null
          priority: string | null
          published: boolean | null
          published_at: string | null
          same_as: string[] | null
          search_vector: unknown
          suggestions: Json | null
          tags: string[] | null
          tiktok: string | null
          title: string | null
          twitter: string | null
          type: Json | null
          wikidata_qid: string | null
          wikipedia: string | null
        }
        SetofOptions: {
          from: "*"
          to: "blogs_famous_people"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      update_notification_preferences: {
        Args: {
          p_email_digest: boolean
          p_email_replies?: boolean
          p_like_on_take: boolean
          p_reply_to_take: boolean
          p_take_on_answered_question: boolean
          p_take_on_your_question: boolean
        }
        Returns: undefined
      }
      upsert_page_analytics_visit: {
        Args: {
          p_click_id_type?: string
          p_click_id_value?: string
          p_content_slug?: string
          p_content_type?: string
          p_fingerprint: string
          p_landing_query?: string
          p_path?: string
          p_path_group?: string
          p_referrer_host?: string
          p_route_id?: string
          p_session_key: string
          p_user_id?: string
          p_utm_campaign?: string
          p_utm_content?: string
          p_utm_medium?: string
          p_utm_source?: string
          p_utm_term?: string
          p_visit_key: string
        }
        Returns: {
          session_id: string
          visit_id: number
        }[]
      }
      visitors_last_30_days: {
        Args: Record<PropertyKey, never>
        Returns: {
          days: string
          number_of_visitors: number
        }[]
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
    : never) = never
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
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never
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
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never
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
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never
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
    : never) = never
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {}
  }
} as const
