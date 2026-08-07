export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      clients: {
        Row: {
          id: string
          user_id: string
          name: string
          dob: string
          phone: string
          email: string
          occupation: string
          smoker: boolean
          dependants: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          dob: string
          phone?: string
          email?: string
          occupation?: string
          smoker?: boolean
          dependants?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          dob?: string
          phone?: string
          email?: string
          occupation?: string
          smoker?: boolean
          dependants?: number
          updated_at?: string
        }
      }
      financial_snapshots: {
        Row: {
          id: string
          client_id: string
          monthly_gross: number
          monthly_net: number
          annual_bonus: number
          food: number
          transport: number
          housing: number
          cash_savings: number
          investments: number
          property_value: number
          cpf_oa: number
          cpf_sa: number
          cpf_ma: number
          home_loan: number
          car_loan: number
          other_loans: number
          existing_life_coverage: number
          existing_ci_coverage: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          client_id: string
          monthly_gross?: number
          monthly_net?: number
          annual_bonus?: number
          food?: number
          transport?: number
          housing?: number
          cash_savings?: number
          investments?: number
          property_value?: number
          cpf_oa?: number
          cpf_sa?: number
          cpf_ma?: number
          home_loan?: number
          car_loan?: number
          other_loans?: number
          existing_life_coverage?: number
          existing_ci_coverage?: number
        }
        Update: {
          monthly_gross?: number
          monthly_net?: number
          annual_bonus?: number
          food?: number
          transport?: number
          housing?: number
          cash_savings?: number
          investments?: number
          property_value?: number
          cpf_oa?: number
          cpf_sa?: number
          cpf_ma?: number
          home_loan?: number
          car_loan?: number
          other_loans?: number
          existing_life_coverage?: number
          existing_ci_coverage?: number
        }
      }
      needs_analyses: {
        Row: {
          id: string
          client_id: string
          income_multiplier: number
          include_ci: boolean
          ci_multiplier: number
          target_retirement_age: number
          desired_monthly_retirement: number
          retirement_duration_years: number
          roi_rate: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          client_id: string
          income_multiplier?: number
          include_ci?: boolean
          ci_multiplier?: number
          target_retirement_age?: number
          desired_monthly_retirement?: number
          retirement_duration_years?: number
          roi_rate?: number
        }
        Update: {
          income_multiplier?: number
          include_ci?: boolean
          ci_multiplier?: number
          target_retirement_age?: number
          desired_monthly_retirement?: number
          retirement_duration_years?: number
          roi_rate?: number
        }
      }
    }
  }
}
