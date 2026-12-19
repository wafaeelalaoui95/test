/**
 * Jibly i18n - French / English / Spanish / German / Dutch / Italian /
 * Portuguese / Arabic (right-to-left)
 *
 * French is the source text. English is hand-written; the other languages
 * live in ./locales and are typed against `Translations`, so a missing
 * key fails the build.
 */

import { es } from './locales/es';
import { de } from './locales/de';
import { nl } from './locales/nl';
import { it } from './locales/it';
import { pt } from './locales/pt';
import { ar } from './locales/ar';

// Arabic (ar) is translated but not offered yet: it is left out of LOCALES,
// so it cannot be picked and isLocale() rejects a stored or browser "ar".
export type Locale = 'fr' | 'en' | 'es' | 'de' | 'nl' | 'it' | 'pt' | 'ar';

export const LOCALES: { code: Locale; label: string; flag: string; rtl: boolean }[] = [
  { code: 'fr', label: 'Français', flag: '🇫🇷', rtl: false },
  { code: 'en', label: 'English', flag: '🇬🇧', rtl: false },
  { code: 'es', label: 'Español', flag: '🇪🇸', rtl: false },
  { code: 'de', label: 'Deutsch', flag: '🇩🇪', rtl: false },
  { code: 'nl', label: 'Nederlands', flag: '🇳🇱', rtl: false },
  { code: 'it', label: 'Italiano', flag: '🇮🇹', rtl: false },
  { code: 'pt', label: 'Português', flag: '🇵🇹', rtl: false },
];

export function isLocale(v: unknown): v is Locale {
  return typeof v === 'string' && LOCALES.some((l) => l.code === v);
}

/** BCP 47 tag for Intl date/number formatting in each locale. */
export const INTL_LOCALE: Record<Locale, string> = {
  fr: 'fr-FR',
  en: 'en-GB',
  es: 'es-ES',
  de: 'de-DE',
  nl: 'nl-NL',
  it: 'it-IT',
  pt: 'pt-PT',
  // Moroccan Arabic conventions; Intl keeps Latin digits for ar-MA.
  ar: 'ar-MA',
};

export function intlLocale(locale: string): string {
  return INTL_LOCALE[locale as Locale] ?? 'fr-FR';
}

/**
 * Some content exists only in French and English: the legal documents (a
 * translation is a legal text and needs the solicitor's sign-off), the SEO
 * guides, the attestation statements and the emails. Visitors reading in
 * another language get the English version of those, except Arabic: our
 * Arabic-reading public is mostly Moroccan, and reads French far more
 * often than English.
 */
export function frOrEn(locale: string): 'fr' | 'en' {
  return locale === 'fr' || locale === 'ar' ? 'fr' : 'en';
}

export type Translations = {
  // Navbar
  nav_send: string;
  nav_travel: string;
  nav_discover: string;
  nav_trust: string;
  nav_my_space: string;
  nav_start: string;
  nav_wallet_title: string;
  nav_wallet_label: string;
  nav_notifications: string;
  nav_menu: string;

  // Hero / Landing
  hero_badge: string;
  hero_title_1: string;
  hero_title_2: string;
  hero_title_keyword: string;
  hero_subtitle: string;
  hero_search_from: string;
  hero_search_to: string;
  hero_search_button: string;
  hero_traveler_prompt: string;
  hero_traveler_cta: string;
  search_label_from: string;
  search_label_to: string;
  search_label_before: string;
  search_button: string;
  search_filters_show: string;
  search_filters_hide: string;
  search_label_flight_date: string;
  login_session_reset_title: string;
  login_session_reset_text: string;
  login_submit: string;
  login_reset_link: string;
  login_forgot: string;
  login_error_auth: string;
  notfound_title: string;
  notfound_text: string;
  notfound_home: string;
  error_title: string;
  error_text: string;
  error_retry: string;
  reset_title: string;
  reset_subtitle: string;
  reset_submit: string;
  reset_sent: string;
  reset_new_title: string;
  reset_new_subtitle: string;
  reset_new_submit: string;
  reset_updated: string;
  reset_back_login: string;
  reset_error_generic: string;
  signup_name_placeholder: string;
  sec_wallet_withdraw_subject: string;
  footer_allowed_items: string;
  footer_route_prefix: string;
  footer_all_guides: string;
  footer_terms: string;
  footer_privacy: string;
  footer_refund: string;
  legal_english_only: string;
  footer_safety: string;
  pay_security_note: string;
  pay_submitting: string;
  pay_submit: string;
  bt_step_booked_short: string;
  bt_step_handover_short: string;
  bt_step_transit_short: string;
  bt_step_delivered_short: string;
  bt_step_paid_short: string;
  bt_payment_safety: string;
  disc_clear: string;
  disc_filter: string;
  disc_filter_before: string;
  disc_filter_budget: string;
  disc_filter_trust: string;
  disc_filter_verified_only: string;
  disc_tab_travelers: string;
  disc_tab_requests: string;
  disc_heading_travelers: string;
  disc_nearby_title: string;
  disc_nearby_sub: string;
  disc_heading_requests: string;
  disc_publish_request: string;
  disc_publish_trip: string;
  disc_trips_count: string;
  disc_price_from: string;
  disc_can_transport: string;
  disc_to_transport: string;
  disc_book_trip: string;
  disc_protection_included: string;
  disc_empty_travelers_route: string;
  disc_empty_requests_route: string;
  disc_empty_travelers: string;
  disc_empty_requests: string;
  disc_empty_hint_search: string;
  disc_empty_hint_travelers: string;
  disc_empty_hint_requests: string;
  disc_clear_search: string;
  disc_age_today: string;
  disc_age_yesterday: string;
  disc_age_days_ago: string;
  disc_you_receive: string;
  disc_on_paid: string;
  disc_i_can_do_it: string;
  prof_not_found: string;
  prof_not_found_desc: string;
  prof_back_to_travelers: string;
  prof_traveler: string;
  prof_choose_category: string;
  prof_error_occurred: string;
  prof_identity_verified: string;
  prof_transports_done_one: string;
  prof_transports_done_other: string;
  prof_verifications: string;
  prof_identity_verified_hint: string;
  prof_email_confirmed: string;
  prof_email_confirmed_hint: string;
  prof_member_since: string;
  prof_member_recent: string;
  prof_account_age_hint: string;
  prof_new_traveler: string;
  prof_experienced_traveler: string;
  prof_trusted_traveler: string;
  prof_transports_made_one: string;
  prof_transports_made_other: string;
  prof_open_trips: string;
  prof_no_open_trips: string;
  prof_starting_from: string;
  prof_jibly_protection_included: string;
  prof_book_this_trip: string;
  prof_booking_step_1: string;
  prof_what_to_send: string;
  prof_fill_to_continue: string;
  prof_description_optional: string;
  prof_description_placeholder: string;
  prof_payment_detail: string;
  prof_traveler_compensation: string;
  prof_jibly_protection_fee: string;
  prof_total: string;
  prof_no_immediate_charge: string;
  prof_no_immediate_charge_desc: string;
  prof_cancel: string;
  prof_continue_to_payment: string;
  prof_payment_step_2: string;
  prof_modify: string;
  prof_saving_booking: string;
  prof_payment_authorized: string;
  prof_payment_authorized_desc_before: string;
  prof_payment_authorized_desc_after: string;
  prof_view_my_space: string;
  prof_close: string;
  pay_success_title: string;
  pay_success_text: string;
  pay_success_cta: string;
  env_success_subtitle: string;
  env_choose_subtitle: string;
  env_fill_route_prompt: string;
  env_searching_travelers: string;
  env_travelers_available_one: string;
  env_travelers_available_other: string;
  env_before_date: string;
  env_more_travelers: string;
  env_none_suitable: string;
  env_publish_public_request: string;
  env_no_traveler_on_route: string;
  env_nearby_routes_intro: string;
  env_alternatives_title: string;
  env_tier_from_country: string;
  env_tier_to_country: string;
  env_tier_both_country: string;
  env_traveler_count_one: string;
  env_traveler_count_other: string;
  env_no_traveler_this_route: string;
  env_no_traveler_publish_hint: string;
  env_publish_free_title: string;
  env_publish_free_cta: string;
  env_back_to_travelers: string;
  env_public_request_title: string;
  env_public_request_subtitle: string;
  env_creation_failed: string;
  env_describe_parcel: string;
  env_confirm_payment: string;
  env_book_traveler: string;
  env_fixed_price: string;
  env_close: string;
  env_parcel_category: string;
  env_description_label: string;
  env_description_placeholder: string;
  env_protection_title: string;
  env_protection_desc: string;
  env_continue_to_payment: string;
  env_traveler_default: string;
  env_traveler_default_def: string;
  env_trips_completed: string;
  env_book: string;
  voy_subtitle: string;
  voy_proposals_sent_one: string;
  voy_proposals_sent_other: string;
  voy_proposals_recap_hint: string;
  voy_see_my_proposals: string;
  voy_flight_details: string;
  voy_flight_details_required_propose: string;
  voy_flight_details_required_trust: string;
  voy_flight_number_label: string;
  voy_flight_number_invalid: string;
  voy_flight_number_invalid_to: string;
  voy_time_optional: string;
  voy_airport_codes_hide: string;
  voy_airport_codes_add: string;
  voy_nearby_toggle: string;
  voy_one_way: string;
  voy_round_trip: string;
  voy_return_date_label: string;
  voy_leg_outbound: string;
  voy_leg_return: string;
  voy_leg_none: string;
  voy_nearby_hint: string;
  voy_nearby_pickup_label: string;
  voy_nearby_dropoff_label: string;
  voy_nearby_add: string;
  voy_nearby_around: string;
  trip_nearby_badge: string;
  trip_nearby_pickup: string;
  trip_nearby_dropoff: string;
  voy_nearby_note_from: string;
  voy_nearby_note_to: string;
  voy_nearby_note_from_rt: string;
  voy_nearby_note_to_rt: string;
  voy_nearby_remove: string;
  voy_optional_paren: string;
  voy_airport_departure: string;
  voy_airport_arrival: string;
  voy_fill_route_prompt: string;
  voy_searching_parcels: string;
  voy_senders_searching_one: string;
  voy_senders_searching_other: string;
  voy_on_your_route: string;
  voy_more_requests: string;
  voy_also_visible_prompt: string;
  voy_publish_trip: string;
  voy_no_parcels_title: string;
  voy_no_parcels_text: string;
  voy_back_to_parcels: string;
  voy_publish_trip_subtitle: string;
  voy_flight_date_label: string;
  voy_sender_fallback: string;
  voy_sender_fallback_def: string;
  voy_proposal_sent: string;
  voy_awaiting_response: string;
  voy_locked: string;
  voy_before_the: string;
  voy_before_the_lc: string;
  voy_net_for_you: string;
  voy_propose: string;
  voy_propose_title: string;
  voy_propose_title_need_flight: string;
  voy_help_sender: string;
  voy_you_will_receive: string;
  voy_close: string;
  voy_what_to_transport: string;
  voy_message_label: string;
  voy_message_placeholder: string;
  voy_how_it_works_next: string;
  voy_how_it_works_text: string;
  voy_cancel: string;
  voy_send_proposal: string;
  voy_send_failed: string;

  // How it works
  how_title: string;
  how_subtitle: string;
  how_step1_title: string;
  how_step1_text: string;
  how_step2_title: string;
  how_step2_text: string;
  how_step3_title: string;
  how_step3_text: string;

  // Travelers preview
  travelers_title: string;
  travelers_subtitle: string;
  travelers_see_all: string;
  travelers_trips: string;

  // Trust pillars (landing)
  home_trust_title: string;
  trust_identity: string;
  trust_data: string;
  trust_messaging: string;
  trust_support: string;

  // Testimonial
  testimonial_quote: string;
  testimonial_author: string;
  // How it works (contextual to the discover tab)
  hiw_send_title: string;
  hiw_send_1: string;
  hiw_send_2: string;
  hiw_send_3: string;
  hiw_send_cta: string;
  hiw_transport_title: string;
  hiw_transport_1: string;
  hiw_transport_2: string;
  hiw_transport_3: string;
  hiw_transport_cta: string;
  hiw_eyebrow: string;
  hiw_send_s1t: string;
  hiw_send_s2t: string;
  hiw_send_s3t: string;
  hiw_transport_s1t: string;
  hiw_transport_s2t: string;
  hiw_transport_s3t: string;

  // Final CTA
  cta_ready: string;
  cta_subtitle: string;
  cta_send_btn: string;
  cta_travel_btn: string;

  // Sender flow
  send_title: string;
  send_subtitle: string;
  send_step_route: string;
  send_step_item: string;
  send_step_details: string;
  send_step_confirm: string;
  send_route_title: string;
  send_label_from: string;
  send_label_to: string;
  send_placeholder_from: string;
  send_placeholder_to: string;
  send_label_date: string;
  send_item_title: string;
  send_item_name_label: string;
  send_item_name_placeholder: string;
  send_label_description: string;
  send_placeholder_description: string;
  send_recipient_label: string;
  send_recipient_me: string;
  send_recipient_other: string;
  send_recipient_rel_label: string;
  send_recipient_rel_placeholder: string;
  send_recipient_code_notice: string;
  send_prescription_required: string;
  send_upload_prescription: string;
  send_forbidden_title: string;
  send_details_title: string;
  send_label_urgency: string;
  send_label_budget: string;
  send_budget_hint_low: string;
  send_confirm_title: string;
  send_recap_route: string;
  send_recap_date: string;
  send_recap_item: string;
  send_recap_urgency: string;
  send_recap_budget: string;
  send_terms: string;
  send_publish: string;
  send_success_title: string;
  send_success_text: string;
  send_success_see_travelers: string;
  send_success_back: string;

  // Traveler flow
  trip_title: string;
  trip_subtitle: string;
  trip_step_route: string;
  trip_step_space: string;
  trip_step_identity: string;
  trip_step_validation: string;
  trip_route_title: string;
  trip_label_time: string;
  trip_space_title: string;
  trip_label_min_comp: string;
  trip_min_comp_hint: string;
  trip_min_comp_hint_band: string;
  trip_min_comp_hint_high: string;
  trip_accepted_categories_label: string;
  trip_accepted_categories_hint: string;
  trip_identity_title: string;
  trip_identity_subtitle: string;
  trip_identity_benefit_1: string;
  trip_identity_benefit_2: string;
  trip_identity_benefit_3: string;
  trip_upload_id: string;
  trip_validation_title: string;
  trip_engagement_1: string;
  trip_engagement_2: string;
  trip_engagement_3: string;
  trip_engagement_4: string;
  trip_engagement_terms: string;
  trip_publish: string;
  trip_success_title: string;
  trip_success_text: string;

  // Matches page
  matches_title: string;
  matches_subtitle: string;
  matches_empty_title: string;
  matches_empty_text: string;
  matches_empty_filtered: string;
  matches_total: string;
  matches_filters: string;
  matches_filter_from: string;
  matches_filter_to: string;
  matches_filter_before: string;
  matches_filter_max_price: string;
  matches_filter_verified: string;
  matches_filter_clear: string;
  matches_publish_btn: string;
  matches_from: string;
  matches_to: string;
  matches_contact: string;
  matches_min: string;

  // Trust page (Safety & Trust FAQ)
  trust_eyebrow: string;
  trust_hero_title: string;
  trust_hero_subtitle: string;
  trust_intent_title: string;
  trust_intent_text: string;
  trust_faq_title: string;

  trust_q1_question: string;
  trust_q1_intro: string;
  trust_q1_item_1: string;
  trust_q1_item_2: string;
  trust_q1_item_3: string;
  trust_q1_item_4: string;
  trust_q1_note: string;

  trust_q2_question: string;
  trust_q2_text: string;

  trust_q3_question: string;
  trust_q3_text: string;

  trust_q4_question: string;
  trust_q4_text: string;

  trust_q5_question: string;
  trust_q5_intro: string;
  trust_q5_item_1: string;
  trust_q5_item_2: string;
  trust_q5_item_3: string;
  trust_q5_item_4: string;

  trust_q6_question: string;
  trust_q6_intro: string;
  trust_q6_item_1: string;
  trust_q6_item_2: string;
  trust_q6_item_3: string;
  trust_q6_item_4: string;
  trust_q6_item_5: string;
  trust_q6_item_6: string;

  trust_footer_title: string;
  trust_footer_text: string;
  trust_footer_cta: string;

  // My Space (dashboard)
  me_title: string;
  me_tab_overview: string;
  me_tab_requests: string;
  me_tab_trips: string;
  me_tab_matches: string;
  me_tab_profile: string;
  me_stats_active: string;
  me_stats_pending: string;
  me_stats_earned: string;
  me_stats_completed: string;
  me_section_my_requests: string;
  me_section_my_trips: string;
  me_section_pending_matches: string;
  me_section_active: string;
  me_section_completed: string;
  me_section_profile: string;
  me_empty_requests: string;
  me_empty_trips: string;
  me_empty_matches: string;
  me_new_request: string;
  me_new_trip: string;
  me_status_pending: string;
  me_status_open: string;
  me_status_matched: string;
  me_status_in_transit: string;
  me_status_completed: string;
  me_status_cancelled: string;
  me_payment_pending: string;
  me_payment_held: string;
  me_payment_released: string;
  me_profile_name: string;
  me_profile_email: string;
  me_profile_phone: string;
  me_profile_verification: string;
  me_profile_verify_now: string;

  // Common
  common_back: string;
  common_next: string;
  common_cancel: string;
  common_close: string;
  gate_identity_required: string;
  gate_identity_accept: string;
  verify_to_accept_title: string;
  identity_reminder_title: string;
  identity_reminder_body: string;
  identity_reminder_cta: string;
  common_save: string;
  common_loading: string;
  common_optional: string;
  common_eur: string;
  common_message: string;
  common_search_placeholder: string;
  common_no_results: string;
  common_clear: string;

  // Country/city picker
  picker_country_placeholder: string;
  picker_city_placeholder: string;
  picker_place_placeholder: string;
  picker_use_custom: string;
  picker_no_place: string;
  picker_country_input_placeholder: string;
  picker_city_input_placeholder: string;
  picker_search_country: string;
  picker_search_city: string;
  picker_cities_label: string;
  picker_locate: string;
  picker_locating: string;
  picker_other_country: string;
  picker_other_city: string;
  picker_geo_unavailable: string;
  picker_geo_denied: string;
  picker_back_countries: string;
  picker_back_cities: string;
  error_same_route: string;

 // Item categories (whitelist MVP)
  cat_documents: string;
  cat_documents_desc: string;
  cat_keys: string;
  cat_keys_desc: string;
  cat_small: string;
  cat_small_desc: string;
  cat_clothes: string;
  cat_clothes_desc: string;
  cat_electronics: string;
  cat_electronics_desc: string;
  cat_otc: string;
  cat_otc_desc: string;
  // Sender/traveler content declarations
  send_certify_label: string;
  send_certify_otc_disclaimer: string;
  safety_vague_desc: string;
  safety_sensitive_alert: string;
  trip_verify_content_label: string;
  
  // Urgency
  urgency_standard: string;
  urgency_standard_hint: string;
  urgency_fast: string;
  urgency_fast_hint: string;
  urgency_urgent: string;
  urgency_urgent_hint: string;

  // Space
  space_envelope: string;
  space_envelope_size: string;
  space_pouch: string;
  space_pouch_size: string;
  space_bag: string;
  space_bag_size: string;

  // Verification
  verif_trusted: string;
  verif_id: string;
  verif_pending: string;
  verif_pending_hint: string;
  verif_email: string;
  verif_none: string;

  // Footer
  footer_tagline: string;
  footer_platform: string;
  footer_trust: string;
  footer_community: string;

  // Admin
  admin_badge: string;
  admin_title: string;
  admin_tab_overview: string;
  admin_tab_requests: string;
  admin_tab_trips: string;
  admin_tab_reports: string;
  admin_tab_users: string;
  admin_tab_matches: string;
  admin_kpi_active_requests: string;
  admin_kpi_weekly_trips: string;
  admin_kpi_matches: string;
  admin_kpi_open_reports: string;
  admin_recent_activity: string;
  admin_queue: string;
  admin_col_sender: string;
  admin_col_traveler: string;
  admin_col_route: string;
  admin_col_category: string;
  admin_col_date: string;
  admin_col_action: string;
  admin_col_space: string;
  admin_col_compensation: string;
  admin_col_status: string;
  admin_col_amount: string;
  admin_action_approve: string;
  admin_action_reject: string;
  admin_action_review: string;
  admin_action_ignore: string;
  admin_status_accepted: string;
  admin_status_in_progress: string;
  admin_status_delivered: string;
  admin_report_by: string;
  admin_report_concerns: string;
  admin_severity_high: string;
  admin_severity_medium: string;
  admin_trips_count: string;
  admin_starts_at: string;
  admin_ago_min: string;
  admin_ago_hour: string;
  admin_activity_trip_validated: string;
  admin_activity_new_request: string;
  admin_activity_report: string;
  admin_activity_id_verified: string;

  // Auth
  auth_login_title: string;
  auth_login_subtitle: string;
  auth_signup_title: string;
  auth_signup_subtitle: string;
  auth_email: string;
  auth_password: string;
  auth_password_hint: string;
  auth_password_show: string;
  auth_password_hide: string;
  auth_full_name: string;
  auth_login_btn: string;
  auth_signup_btn: string;
  auth_send_magic: string;
  auth_tab_password: string;
  auth_tab_magic: string;
  auth_magic_sent_title: string;
  auth_magic_sent_text: string;
  auth_check_email_title: string;
  auth_check_email_text: string;
  auth_no_account: string;
  auth_has_account: string;
  auth_signup_link: string;
  auth_login_link: string;
  auth_logout: string;
  account_danger_zone: string;
  account_delete_title: string;
  account_delete_text: string;
  account_delete_btn: string;
  account_delete_confirm_title: string;
  account_delete_confirm_text: string;
  account_delete_confirm_btn: string;
  account_delete_cancel: string;
  account_delete_typing_label: string;
  account_delete_typing_placeholder: string;
  auth_error_generic: string;
  auth_login_required: string;
  loading: string;
  empty_my_requests: string;
  empty_my_trips: string;
  empty_open_trips: string;

  // Notifications dropdown
  notif_mark_all_read: string;
  notif_empty: string;
  notif_see_all: string;
  notif_view_details: string;
  notif_my_messages: string;
  notif_time_now: string;
  notif_time_min: string;
  notif_time_hour: string;
  notif_time_day: string;

  // Chat
  chat_qr_address_label: string;
  chat_qr_address_text: string;
  chat_qr_parcel_label: string;
  chat_qr_parcel_text: string;
  chat_qr_arriving_label: string;
  chat_qr_arriving_text: string;
  chat_qr_code_label: string;
  chat_qr_code_text: string;
  chat_traceability_notice: string;
  chat_code_hint_handover_sender: string;
  chat_code_hint_handover_traveler: string;
  chat_code_hint_delivery_traveler: string;
  chat_code_hint_delivery_sender: string;
  chat_empty_line1: string;
  chat_empty_line2: string;
  chat_input_placeholder: string;
  chat_load_error: string;
  chat_send_error: string;
  chat_no_phone: string;
  chat_no_email: string;
  chat_send_error_retry: string;
  chat_close: string;
  chat_send: string;
  chat_hide: string;

  // Trust / FAQ page
  tp_hero_badge: string;
  tp_hero_title: string;
  tp_hero_title_accent: string;
  tp_hero_subtitle: string;
  tp_how_eyebrow: string;
  tp_how_title: string;
  tp_how_step1_title: string;
  tp_how_step1_body: string;
  tp_how_step2_title: string;
  tp_how_step2_body: string;
  tp_how_step3_title: string;
  tp_how_step3_body: string;
  tp_pay_eyebrow: string;
  tp_pay_title: string;
  tp_pay_title_line2: string;
  tp_pay_body: string;
  tp_pay_stripe_badge: string;
  tp_pay_step1: string;
  tp_pay_step2: string;
  tp_pay_step3: string;
  tp_pay_step4: string;
  tp_pay_step5: string;
  tp_pay_footnote: string;
  tp_pillars_eyebrow: string;
  tp_pillars_title: string;
  tp_pillar1_title: string;
  tp_pillar1_body: string;
  tp_pillar2_title: string;
  tp_pillar2_body: string;
  tp_pillar3_title: string;
  tp_pillar3_body: string;
  tp_pillar4_title: string;
  tp_pillar4_body: string;
  tp_allowed_title: string;
  tp_allowed_body: string;
  tp_allowed_cta: string;
  tp_faq_eyebrow: string;
  tp_faq_title: string;
  tp_faq_q1: string;
  tp_faq_a1: string;
  tp_faq_q2: string;
  tp_faq_a2: string;
  tp_faq_q3: string;
  tp_faq_a3: string;
  tp_faq_q4: string;
  tp_faq_a4: string;
  tp_faq_q5: string;
  tp_faq_a5: string;
  tp_contact_title: string;
  tp_contact_body_before: string;
  tp_contact_body_after: string;
  tp_cta_title: string;
  tp_cta_body: string;
  tp_cta_send: string;
  tp_cta_travel: string;

  // CGU (terms) + objets-autorises pages
  cgu_back_home: string;
  cgu_badge: string;
  cgu_title: string;
  cgu_last_updated: string;
  cgu_review_note: string;
  cgu_intro: string;
  cgu_s1_title: string;
  cgu_s1_p1: string;
  cgu_s1_p2: string;
  cgu_s2_title: string;
  cgu_s2_p1: string;
  cgu_s2_p2: string;
  cgu_s3_title: string;
  cgu_s3_p1: string;
  cgu_s3_p2: string;
  cgu_s3_p3: string;
  cgu_s3_p4_pre: string;
  cgu_s3_p4_link: string;
  cgu_s3_p4_post: string;
  cgu_s4_title: string;
  cgu_s4_p1: string;
  cgu_s4_li1: string;
  cgu_s4_li2: string;
  cgu_s4_p2: string;
  cgu_s5_title: string;
  cgu_s5_p1: string;
  cgu_s5_p2: string;
  cgu_s6_title: string;
  cgu_s6_p1: string;
  cgu_s7_title: string;
  cgu_s7_p1: string;
  cgu_s7_li1: string;
  cgu_s7_li2: string;
  cgu_s7_li3: string;
  cgu_s7_li4: string;
  cgu_s7_li5: string;
  cgu_s7_li6: string;
  cgu_s7_p2: string;
  cgu_s7_li7: string;
  cgu_s7_li8: string;
  cgu_s7_li9: string;
  cgu_s7_li10: string;
  cgu_s8_title: string;
  cgu_s8_p1: string;
  cgu_s9_title: string;
  cgu_s9_p1: string;
  cgu_s9_p2: string;
  cgu_s10_title: string;
  cgu_s10_p1: string;
  cgu_s11_title: string;
  cgu_s11_p1: string;
  cgu_s12_title: string;
  cgu_s12_p1: string;
  cgu_callouts_title: string;
  cgu_callout1_title: string;
  cgu_callout1_body: string;
  cgu_callout2_title: string;
  cgu_callout2_body: string;
  cgu_callout3_title: string;
  cgu_callout3_body: string;
  cgu_callout4_title: string;
  cgu_callout4_body: string;
  cgu_cta_text: string;
  cgu_cta_button: string;
  oa_badge: string;
  oa_hero_title: string;
  oa_hero_subtitle: string;
  oa_allowed_eyebrow: string;
  oa_allowed_heading: string;
  oa_allowed1_label: string;
  oa_allowed1_examples: string;
  oa_allowed2_label: string;
  oa_allowed2_examples: string;
  oa_allowed3_label: string;
  oa_allowed3_examples: string;
  oa_allowed4_label: string;
  oa_allowed4_examples: string;
  oa_allowed5_label: string;
  oa_allowed5_examples: string;
  oa_allowed6_label: string;
  oa_allowed6_examples: string;
  oa_otc_title: string;
  oa_otc_p1: string;
  oa_otc_p2: string;
  oa_otc_p2_emphasis: string;
  oa_forbidden_eyebrow: string;
  oa_forbidden_heading: string;
  oa_forbidden_subtitle: string;
  oa_forbidden_tag: string;
  oa_forbidden1_label: string;
  oa_forbidden1_reason: string;
  oa_forbidden2_label: string;
  oa_forbidden2_reason: string;
  oa_forbidden3_label: string;
  oa_forbidden3_reason: string;
  oa_forbidden4_label: string;
  oa_forbidden4_reason: string;
  oa_forbidden5_label: string;
  oa_forbidden5_reason: string;
  oa_forbidden6_label: string;
  oa_forbidden6_reason: string;
  oa_forbidden7_label: string;
  oa_forbidden7_reason: string;
  oa_forbidden8_label: string;
  oa_forbidden8_reason: string;
  oa_consequences_title: string;
  oa_consequences_p1: string;
  oa_consequences_strong1: string;
  oa_consequences_p2: string;
  oa_consequences_strong2: string;
  oa_consequences_p3: string;
  oa_consequences_strong3: string;
  oa_consequences_p4: string;
  oa_dd_eyebrow: string;
  oa_dd_title: string;
  oa_dd_subtitle: string;
  oa_dd_card1_title: string;
  oa_dd_card1_quote: string;
  oa_dd_card2_title: string;
  oa_dd_card2_quote: string;
  oa_dd_card3_title: string;
  oa_dd_card3_body: string;
  oa_cta_title: string;
  oa_cta_subtitle: string;
  oa_cta_button: string;

  // My Space dashboard (MePageClient)
  me2_role_sender: string;
  me2_role_sender_lc: string;
  me2_role_traveler: string;
  me2_role_traveler_lc: string;
  me2_role_someone: string;
  me2_tab_trips: string;
  me2_tab_sends: string;
  me2_delivery_code_unavailable: string;
  me2_pickup_code_unavailable: string;
  me2_receipt_recorded_transfer_pending: string;
  me2_wallet_label: string;
  me2_wallet_total_received: string;
  me2_wallet_empty_hint: string;
  me2_withdraw_earnings: string;
  me2_coming_soon: string;
  me2_withdraw_modal_title: string;
  me2_withdraw_modal_text: string;
  me2_your_balance: string;
  me2_withdraw_question: string;
  me2_withdraw_q: string;
  me2_withdraw_why: string;
  me2_withdraw_reason_other_way: string;
  me2_withdraw_reason_not_needed: string;
  me2_withdraw_reason_plans: string;
  me2_withdraw_reason_nobody: string;
  me2_withdraw_reason_other: string;
  me2_withdraw_note_optional_ph: string;
  me2_withdraw_note_required_ph: string;
  me2_withdraw_keep: string;
  me2_withdraw_confirm: string;
  me2_withdraw_failed: string;
  me2_withdraw_blocked: string;
  me2_got_it: string;
  me2_my_reservations: string;
  me2_my_reservations_subtitle: string;
  me2_delivered_confirmed: string;
  me2_delivered_to_confirm: string;
  me2_view_proof: string;
  me2_i_received: string;
  me2_rate: string;
  me2_you_rated: string;
  me2_x_rated_you: string;
  me2_x_accepted: string;
  me2_arrange_transport_details: string;
  me2_delivery_proof: string;
  me2_handed_to: string;
  me2_note_label: string;
  me2_early_reason_label: string;
  sj_accepted: string;
  sj_pickup: string;
  buy_toggle_title: string;
  buy_toggle_desc: string;
  buy_budget_label: string;
  buy_link_label: string;
  buy_link_placeholder: string;
  buy_item_budget: string;
  buy_processing_fee: string;
  buy_unused_refunded: string;
  buy_badge: string;
  buy_report_title: string;
  buy_report_desc: string;
  buy_report_price: string;
  buy_report_receipt: string;
  buy_report_submit: string;
  buy_waiting_sender: string;
  buy_bought: string;
  buy_view_receipt: string;
  buy_reimbursed_note: string;
  buy_err_over_budget: string;
  buy_err_generic: string;
  sj_purchase: string;
  sj_purchase_done_sender: string;
  sj_purchase_done_traveler: string;
  sj_voyage: string;
  sj_delivered: string;
  sj_now: string;
  sj_voyage_now_sender: string;
  sj_voyage_now_traveler: string;
  sj_accepted_sub_sender: string;
  sj_accepted_sub_traveler: string;
  sj_pickup_done_sender: string;
  sj_pickup_done_traveler: string;
  sj_pickup_rem_sender_code: string;
  sj_pickup_rem_sender_thirdparty: string;
  sj_pickup_rem_traveler: string;
  sj_voyage_sub: string;
  sj_delivered_done: string;
  sj_delivered_hint_sender: string;
  sj_delivered_hint_traveler: string;
  me2_uploaded_on: string;
  me2_auto_close_on: string;
  me2_how_to_contact: string;
  me2_message: string;
  me2_delivered_by: string;
  me2_carried_by: string;
  me2_call: string;
  me2_whatsapp_not_provided: string;
  me2_handoff_code_title: string;
  me2_handoff_code_desc: string;
  me2_view_code: string;
  me2_package_handed_to: string;
  me2_report_problem: string;
  me2_status_new: string;
  me2_status_pending: string;
  me2_status_declined: string;
  me2_status_expired: string;
  me2_decline: string;
  me2_pay: string;
  err_session_expired: string;
  err_identity_required_short: string;
  err_trip_unavailable: string;
  err_booking_changed: string;
  err_payment_setup: string;
  err_payment_failed: string;
  err_network: string;
  err_too_many_attempts: string;
  err_invalid_credentials: string;
  err_email_not_confirmed: string;
  err_weak_password: string;
  err_same_password: string;
  err_invalid_email: string;
  err_account_exists: string;
  err_reset_link_expired: string;
  account_delete_active_obligation: string;
  neg_propose_other_price: string;
  neg_your_price_label: string;
  neg_min_hint: string;
  neg_err_below_minimum: string;
  neg_err_not_lower: string;
  neg_err_not_higher: string;
  neg_err_above_original: string;
  neg_err_generic: string;
  neg_err_payment_expired: string;
  neg_listed_price: string;
  neg_keep_listed: string;
  neg_offer_note: string;
  neg_offer_sent_title: string;
  neg_offer_sent_desc: string;
  neg_sender_proposes: string;
  neg_you_would_receive: string;
  neg_sender_pays: string;
  neg_instead_of: string;
  neg_accept_price: string;
  neg_refuse: string;
  neg_counter: string;
  neg_counter_title: string;
  neg_counter_traveler_label: string;
  neg_counter_traveler_hint: string;
  neg_counter_sender_hint: string;
  neg_counter_once: string;
  neg_send_counter: string;
  neg_waiting_traveler: string;
  neg_waiting_sender: string;
  neg_traveler_counters: string;
  neg_your_offer_was: string;
  neg_last_word: string;
  neg_authorise: string;
  neg_sender_counter_note: string;
  neg_pill_price_proposed: string;
  neg_pill_counter: string;
  me2_cancel_failed: string;
  me2_cancel_already_done: string;
  me2_from_price: string;
  me2_cancel_trip: string;
  me2_cancel_trip_q: string;
  me2_checking_bookings: string;
  me2_cancel_trip_final: string;
  me2_cancel_trip_planned: string;
  me2_cancel_trip_confirm: string;
  // Cancelling a trip — the traveller's side. See CancelTripModal.
  me2_cancel_one_counting: string;
  me2_cancel_n_counting: string;
  me2_cancel_consequences: string;
  me2_cancel_why: string;
  me2_cancel_why_required: string;
  me2_cancel_reason_flight: string;
  me2_cancel_reason_plans: string;
  me2_cancel_reason_space: string;
  me2_cancel_reason_safety: string;
  me2_cancel_reason_other: string;
  me2_cancel_note_optional_ph: string;
  me2_cancel_note_required_ph: string;
  me2_cancel_note_shared: string;
  // Cancelled booking — the sender's side. See CancelledBookingPanel.
  me2_cancelled_title: string;
  me2_cancelled_declined: string;
  me2_cancelled_expired: string;
  me2_cancelled_reason_flight_cancelled: string;
  me2_cancelled_reason_plans_changed: string;
  me2_cancelled_reason_no_space: string;
  me2_cancelled_reason_safety_concern: string;
  me2_cancelled_reason_other: string;
  me2_cancelled_refunded: string;
  me2_cancelled_never_charged: string;
  me2_cancelled_refund_pending: string;
  me2_cancelled_no_payment: string;
  me2_cancelled_alternatives: string;
  me2_cancelled_alt_loading: string;
  me2_cancelled_alt_none: string;
  me2_cancelled_find_another: string;
  me2_keep_trip: string;
  me2_cancelling: string;
  me2_confirm_cancel: string;
  me2_my_proposals_sent: string;
  me2_my_proposals_sent_subtitle: string;
  me2_requests_received: string;
  me2_requests_received_subtitle: string;
  me2_no_pending_requests: string;
  me2_to_deliver: string;
  me2_history: string;
  me2_status_cashed_in: string;
  me2_status_delivered: string;
  me2_status_accepted: string;
  me2_accept: string;
  me2_view_request: string;
  me2_accept_check_title: string;
  me2_category_unlisted: string;
  me2_accept_check_label: string;
  me2_accept_doubt: string;
  me2_accept_confirm: string;
  me2_accept_cancel: string;
  me2_early_deliver_title: string;
  me2_early_deliver_text: string;
  me2_early_deliver_reason_label: string;
  me2_early_deliver_reason_placeholder: string;
  me2_early_deliver_ack: string;
  me2_early_deliver_told_sender: string;
  me2_early_deliver_confirm: string;
  me2_open_conversation: string;
  me2_messages: string;
  me2_i_delivered: string;
  me2_phone_hint: string;
  me2_city: string;
  me2_country: string;
  me2_saved: string;
  me2_verify_identity_title: string;
  me2_mandatory: string;
  me2_verify_identity_desc: string;
  me2_id_verified_label: string;
  me2_identity_verified: string;
  me2_verify_start_failed: string;
  me2_error_retry: string;
  // Stripe Connect payout setup (components/PayoutSetup.tsx)
  payout_setup_cta: string;
  payout_setup_title: string;
  payout_setup_sub: string;
  payout_start_failed: string;
  payout_identity_first: string;
  payout_checking: string;
  payout_ready_title: string;
  payout_ready_sub: string;
  me2_tab_payouts: string;
  payout_country_label: string;
  payout_country_placeholder: string;
  payout_country_hint: string;
  payout_manage_cta: string;
  payout_bank_label: string;
  payout_manage_failed: string;
  payout_reminder_countries: string;
  payout_countries_traveller: string;
  payout_countries_sender: string;
  payout_countries_more: string;
  payout_countries_less: string;
  payout_countries_detail: string;
  payout_reminder_body: string;
  payout_reminder_link: string;
  me2_verify_my_identity: string;
  me2_update_failed: string;
  me2_confirm_and_pay: string;
  me2_with_traveler: string;
  me2_back: string;
  me2_my_packages: string;
  me2_publish_request: string;
  me2_no_sends: string;
  me2_bucket_todo: string;
  me2_bucket_in_progress: string;
  me2_bucket_searching: string;
  me2_bucket_delivered: string;
  me2_bucket_cancelled: string;
  me2_select_send: string;
  me2_sub_proposes: string;
  me2_sub_delivered_by: string;
  me2_sub_to_confirm: string;
  me2_sub_in_transit: string;
  me2_sub_waiting_for: string;
  me2_sub_cancelled: string;
  me2_before_date: string;
  me2_description: string;
  me2_searching_traveler_title: string;
  me2_searching_traveler_text: string;
  me2_my_trips: string;
  me2_publish_trip: string;
  me2_no_trips: string;
  me2_past_trips: string;
  me2_cancelled_trips: string;
  me2_select_trip: string;
  me2_packages_unit: string;
  me2_flight: string;
  me2_departure: string;
  me2_packages_unit_caps: string;
  me2_earnings_on_flight: string;
  me2_no_packages_on_flight: string;
  me2_earnings_none_yet: string;
  me2_find_packages_on_route: string;
  me2_pill_new_request: string;
  me2_pill_delivery_confirmed: string;
  me2_pill_delivered_give_code: string;
  me2_pill_picked_up_to_deliver: string;
  me2_pill_payment_held_to_pickup: string;
  me2_pill_to_deliver: string;
  me2_i_picked_up: string;
  me2_traveler_handoff_desc: string;
  me2_view_delivery_code: string;
  me2_delivery_code_desc: string;
  me2_confirm_delivery: string;
  me2_history_empty: string;
  me2_history_missions: string;
  me2_history_sends: string;
  me2_history_proposals: string;
  me2_history_cancelled_trips: string;
  me2_cancelled_label: string;

  // Pickup / delivery code & proof modals
  pickup_close: string;
  pickup_show_title_delivery: string;
  pickup_show_title_pickup: string;
  pickup_show_body_delivery: string;
  pickup_show_body_pickup: string;
  pickup_show_code_label_delivery: string;
  pickup_show_code_label_pickup: string;
  pickup_show_copied: string;
  pickup_show_copy: string;
  pickup_show_warning_delivery: string;
  pickup_show_warning_pickup: string;
  inspect_title: string;
  inspect_confirm: string;
  inspect_refuse_hint: string;
  inspect_record_failed: string;
  me2_certify_to_pay: string;
  pickup_enter_title_delivery: string;
  pickup_enter_title_pickup: string;
  pickup_enter_err_too_many: string;
  pickup_enter_err_invalid_delivery: string;
  pickup_enter_err_invalid_pickup: string;
  pickup_enter_err_already_delivery: string;
  pickup_enter_err_already_pickup: string;
  pickup_enter_err_not_traveler: string;
  pickup_enter_err_not_sender: string;
  pickup_enter_err_no_proof: string;
  pickup_enter_err_generic: string;
  pickup_enter_err_unexpected: string;
  pickup_enter_body_delivery: string;
  pickup_enter_body_pickup: string;
  pickup_enter_verifying: string;
  pickup_enter_auto_validate: string;
  pickup_enter_footer_delivery: string;
  pickup_enter_footer_pickup: string;
  pickup_enter_footer_pickup_article: string;
  pickup_proof_err_photo_too_large: string;
  pickup_proof_err_no_photo: string;
  pickup_proof_err_no_name: string;
  pickup_proof_err_upload_failed: string;
  pickup_proof_err_generic: string;
  pickup_proof_eyebrow: string;
  pickup_proof_title: string;
  pickup_proof_intro: string;
  pickup_proof_photo_label: string;
  pickup_proof_preview_alt: string;
  pickup_proof_remove_photo: string;
  pickup_proof_photo_cta: string;
  pickup_proof_receiver_label: string;
  pickup_proof_receiver_placeholder: string;
  pickup_proof_receiver_hint: string;
  pickup_proof_note_label: string;
  pickup_proof_note_placeholder: string;
  pickup_proof_cancel: string;
  pickup_proof_submitting: string;
  pickup_proof_submit: string;

  // Review / dispute / respond modals
  rev_close: string;
  rev_cancel: string;
  rev_sending: string;
  rev_review_eyebrow: string;
  rev_review_title: string;
  rev_review_subtitle_traveler: string;
  rev_review_subtitle_sender: string;
  rev_review_placeholder_traveler: string;
  rev_review_placeholder_sender: string;
  rev_rating_1: string;
  rev_rating_2: string;
  rev_rating_3: string;
  rev_rating_4: string;
  rev_rating_5: string;
  rev_select_rating: string;
  rev_stars_singular: string;
  rev_stars_plural: string;
  rev_comment_label: string;
  rev_submit_review: string;
  rev_err_already_reviewed: string;
  rev_err_cannot_review_yet: string;
  rev_err_save_failed: string;
  rev_dispute_title: string;
  rev_dispute_intro_before: string;
  rev_dispute_intro_after: string;
  rev_dispute_cat_not_delivered: string;
  rev_dispute_cat_not_delivered_desc: string;
  rev_dispute_cat_damaged: string;
  rev_dispute_cat_damaged_desc: string;
  rev_dispute_cat_wrong_item: string;
  rev_dispute_cat_wrong_item_desc: string;
  rev_dispute_cat_late: string;
  rev_dispute_cat_late_desc: string;
  rev_dispute_cat_other: string;
  rev_dispute_cat_other_desc: string;
  rev_dispute_cat_mismatch: string;
  rev_dispute_cat_mismatch_desc: string;
  rev_dispute_cat_no_confirm: string;
  rev_dispute_cat_no_confirm_desc: string;
  // The three the Cancellation & Refund Policy turns on. Everything above is
  // about a parcel that arrived wrong; these are about a journey that never
  // happened, which is most of what the policy actually decides.
  rev_dispute_cat_no_show: string;
  rev_dispute_cat_no_show_desc: string;
  rev_dispute_cat_refused: string;
  rev_dispute_cat_refused_desc: string;
  rev_dispute_cat_disruption: string;
  rev_dispute_cat_disruption_desc: string;
  // A sender ending a booking the traveller has already accepted.
  me2_bcancel_link: string;
  me2_bcancel_title: string;
  me2_bcancel_intro: string;
  me2_bcancel_reason_not_needed: string;
  me2_bcancel_reason_another_way: string;
  me2_bcancel_reason_handover: string;
  me2_bcancel_reason_unresponsive: string;
  me2_bcancel_reason_not_agreed: string;
  me2_bcancel_reason_other: string;
  me2_bcancel_note_label: string;
  me2_bcancel_note_ph: string;
  me2_bcancel_money_captured: string;
  me2_bcancel_money_hold: string;
  me2_bcancel_listing_down: string;
  me2_bcancel_submit: string;
  me2_bcancel_keep: string;
  me2_bcancel_err_reason: string;
  me2_bcancel_err_note: string;
  me2_bcancel_err_handed: string;
  me2_bcancel_err_failed: string;
  // Size and value of the parcel, asked of the sender.
  send_size_label: string;
  send_size_hint: string;
  send_value_label: string;
  send_value_hint: string;
  send_value_ph: string;
  send_err_size: string;
  send_err_value: string;
  rev_dispute_desc_label: string;
  rev_dispute_desc_placeholder: string;
  rev_dispute_submit: string;
  rev_dispute_abuse_warning: string;
  rev_dispute_err_no_category: string;
  rev_dispute_err_short_desc: string;
  rev_dispute_err_submit_failed: string;
  rev_respond_sender_fallback: string;
  rev_respond_err_failed: string;
  rev_respond_eyebrow: string;
  rev_respond_sender_role: string;
  rev_respond_category: string;
  rev_respond_before_date: string;
  rev_respond_which_flight: string;
  rev_respond_loading_flights: string;
  rev_respond_new_flight: string;
  rev_respond_flight_date: string;
  rev_respond_flight_saved_note: string;
  date_pick: string;
  date_prev_month: string;
  date_next_month: string;
  rev_respond_publish_label: string;
  rev_respond_publish_hint: string;
  rev_respond_publish_price: string;
  rev_respond_publish_price_min: string;
  rev_respond_if_accepted: string;
  rev_respond_you_receive: string;
  rev_respond_jibly_protection: string;
  rev_respond_message_label: string;
  rev_respond_message_placeholder: string;
  rev_respond_reassurance: string;
  rev_respond_submit: string;

  // Secondary pages (notifications, messages, history, wallet)
  sec_back_to_space: string;
  sec_login: string;
  sec_loading: string;
  sec_load_more: string;
  sec_load_error: string;
  sec_user_fallback: string;
  sec_notif_title: string;
  sec_notif_subtitle: string;
  sec_notif_mark_all_read: string;
  sec_notif_empty_title: string;
  sec_notif_empty_body: string;
  sec_msg_title: string;
  sec_msg_subtitle: string;
  sec_msg_login_prompt: string;
  sec_msg_empty_title: string;
  sec_msg_empty_body: string;
  sec_msg_you_prefix: string;
  sec_msg_no_message: string;
  sec_hist_title: string;
  sec_hist_subtitle: string;
  sec_hist_login_prompt: string;
  sec_hist_tab_transports: string;
  sec_hist_tab_envois: string;
  sec_hist_empty_title: string;
  sec_hist_empty_transports: string;
  sec_hist_empty_envois: string;
  sec_hist_status_cancelled_trip: string;
  sec_hist_status_declined: string;
  sec_hist_status_delivered: string;
  sec_hist_status_confirmed: string;
  sec_hist_view_proof: string;
  sec_wallet_title: string;
  sec_wallet_subtitle: string;
  sec_wallet_available: string;
  sec_wallet_balance_label: string;
  sec_wallet_tx_count_singular: string;
  sec_wallet_tx_count_plural: string;
  sec_wallet_withdraw: string;
  sec_wallet_coming_soon: string;
  sec_wallet_account_holder: string;
  sec_wallet_account_holder_placeholder: string;
  sec_wallet_withdraw_note_before: string;
  sec_wallet_withdraw_note_after: string;
  sec_wallet_pending: string;
  sec_wallet_no_pending: string;
  sec_wallet_to_receive: string;
  sec_wallet_history: string;
  sec_wallet_empty_title: string;
  sec_wallet_empty_body: string;
  sec_wallet_publish_trip: string;
  sec_wallet_sender_fallback: string;
  sec_wallet_status_captured: string;
  sec_wallet_status_pending: string;
  sec_wallet_status_cancelled: string;
  // Formerly inline fr/en ternaries
  me_name_locked_hint: string;
  me_all_parcels_delivered: string;
  me_see_earnings: string;
  me_edit: string;
  me_delete: string;
  me_edit_trip: string;
  me_pill_paid: string;
  me_pill_payout_on_way: string;
  signup_already_title: string;
  signup_already_text: string;
  signup_spam_hint: string;
  reset_spam_hint: string;
  send_traveller_receives: string;
  send_you_pay: string;
  home_guides_title: string;
  home_guides_all: string;
  signup_forgot_hint: string;
};

export const translations: Record<Locale, Translations> = {
  fr: {
    signup_forgot_hint: "Mot de passe oublié ? Le lien est sur la page de connexion.",
    me_name_locked_hint: "Correspond à votre pièce d’identité vérifiée et ne peut pas être modifié.",
    me_all_parcels_delivered: "Tous les colis de ce vol ont été livrés.",
    me_see_earnings: "Voir mes gains",
    me_edit: "Modifier",
    me_delete: "Supprimer",
    me_edit_trip: "Modifier ce voyage",
    me_pill_paid: "✓ Payé",
    me_pill_payout_on_way: "⏳ Paiement en route",
    signup_already_title: "Vous avez déjà un compte",
    signup_already_text: "Cette adresse est déjà inscrite. Connectez-vous plutôt que de créer un nouveau compte.",
    signup_spam_hint: "Rien au bout d’une minute ou deux ? Regardez dans vos spams ou courriers indésirables, c’est presque toujours là qu’il se trouve.",
    reset_spam_hint: "Rien au bout d’une minute ou deux ? Regardez dans vos spams.",
    send_traveller_receives: "Le voyageur reçoit",
    send_you_pay: "Vous payez",
    home_guides_title: "Que voulez-vous envoyer ?",
    home_guides_all: "Tous nos guides →",
    nav_send: 'Je cherche un voyageur',
    nav_travel: 'Je peux transporter',
    nav_discover: 'Découvrir',
    nav_trust: 'FAQ - Sérénité',
    nav_my_space: 'Mon espace',
    nav_start: 'S\'inscrire',
    nav_wallet_title: 'Mon portefeuille',
    nav_wallet_label: 'Portefeuille',
    nav_notifications: 'Notifications',
    nav_menu: 'Menu',

    hero_badge: 'Communauté de voyageurs vérifiés',
    hero_title_1: 'Quelqu\'un voyage déjà',
    hero_title_2: 'dans votre direction.',
    hero_title_keyword: 'Envoi de colis sécurisés entre particuliers',
    hero_subtitle: 'Besoin d\'envoyer un document, des clés ou un petit colis ? Trouvez un voyageur qui effectue déjà le trajet, choisissez votre prix et réservez en toute sécurité avec Jibly.',
    hero_search_from: 'Ville de départ',
    hero_search_to: 'Ville d\'arrivée',
    hero_search_button: 'Trouver un voyageur',
    hero_traveler_prompt: 'Vous voyagez bientôt ?',
    hero_traveler_cta: 'Gagnez de l’argent en transportant un colis',
    search_label_from: 'Départ',
    search_label_to: 'Arrivée',
    search_label_before: 'Avant le',
    search_button: 'Rechercher',
    search_filters_show: 'Filtres avancés',
    search_filters_hide: 'Masquer les filtres',
    search_label_flight_date: 'Date du vol',
    login_session_reset_title: 'Votre session a été réinitialisée.',
    login_session_reset_text: 'Reconnectez-vous pour continuer.',
    login_submit: 'Se connecter',
    login_reset_link: 'Problème de connexion ? Réinitialiser',
    login_forgot: 'Mot de passe oublié ?',
    login_error_auth: 'Le lien de connexion est invalide ou expiré. Merci de te reconnecter.',
    notfound_title: 'Page introuvable',
    notfound_text: 'Cette page n\'existe pas ou a été déplacée.',
    notfound_home: 'Retour à l\'accueil',
    error_title: 'Une erreur est survenue',
    error_text: 'Un problème inattendu s\'est produit. Réessaie, ou reviens à l\'accueil.',
    error_retry: 'Réessayer',
    reset_title: 'Mot de passe oublié',
    reset_subtitle: 'Entre ton email : on t\'envoie un lien pour le réinitialiser.',
    reset_submit: 'Envoyer le lien',
    reset_sent: 'Si un compte existe pour cet email, un lien de réinitialisation vient d\'être envoyé. Vérifie ta boîte de réception.',
    reset_new_title: 'Nouveau mot de passe',
    reset_new_subtitle: 'Choisis un nouveau mot de passe pour ton compte.',
    reset_new_submit: 'Mettre à jour le mot de passe',
    reset_updated: 'Mot de passe mis à jour. Tu peux te connecter.',
    reset_back_login: 'Retour à la connexion',
    reset_error_generic: 'Impossible de traiter la demande. Réessaie.',
    signup_name_placeholder: 'Salma El Amrani',
    sec_wallet_withdraw_subject: 'Retrait de mes gains',
    footer_allowed_items: 'Objets autorisés',
    footer_route_prefix: 'Colis',
    footer_all_guides: 'Tous les guides',
    footer_terms: 'CGU',
    footer_privacy: 'Confidentialité',
    footer_refund: 'Annulation et remboursement',
    legal_english_only: 'Ce document juridique est rédigé en anglais. Jibly Limited est une société de droit anglais.',
    footer_safety: 'Règles de sécurité',
    pay_security_note: 'Paiement sécurisé par Stripe. Votre carte est autorisée mais pas débitée. Le montant ne sera prélevé que si le voyageur accepte. En cas de refus, l’autorisation est libérée.',
    pay_submitting: 'Confirmation…',
    pay_submit: 'Confirmer le paiement',
    bt_step_booked_short: 'Réservé',
    bt_step_handover_short: 'Remis',
    bt_step_transit_short: 'Transport',
    bt_step_delivered_short: 'Livré',
    bt_step_paid_short: 'Payé',
    bt_payment_safety: '🔒 Votre paiement est conservé en sécurité jusqu’à la confirmation de la livraison.',
    disc_clear: 'Effacer',
    disc_filter: 'Filtrer',
    disc_filter_before: 'avant le {date}',
    disc_filter_budget: 'Budget maximum',
    disc_filter_trust: 'Confiance',
    disc_filter_verified_only: 'Identité vérifiée uniquement',
    disc_tab_travelers: 'Voyageurs',
    disc_tab_requests: 'Demandes',
    disc_heading_travelers: 'Voyageurs disponibles',
    disc_nearby_title: 'À proximité',
    disc_nearby_sub: 'Même pays, mais une autre ville que celle que vous avez cherchée.',
    disc_heading_requests: 'Demandes de transport',
    disc_publish_request: 'Publier ma demande',
    disc_publish_trip: 'Publier mon trajet',
    disc_trips_count: 'trajets',
    disc_price_from: 'Prix',
    disc_can_transport: 'Peut transporter',
    disc_to_transport: 'À transporter',
    disc_book_trip: 'Réserver ce trajet',    disc_protection_included: 'frais de service inclus',
    disc_empty_travelers_route: 'Aucun voyageur sur cette route',
    disc_empty_requests_route: 'Aucune demande sur cette route',
    disc_empty_travelers: 'Aucun voyageur pour le moment',
    disc_empty_requests: 'Aucune demande pour le moment',
    disc_empty_hint_search: 'Essayez d’élargir vos critères.',
    disc_empty_hint_travelers: 'Publiez votre demande, on vous prévient dès qu’un voyageur passe par chez vous.',
    disc_empty_hint_requests: 'Publiez votre trajet - les expéditeurs vous trouveront.',
    disc_clear_search: 'Effacer la recherche',
    disc_age_today: 'Aujourd’hui',
    disc_age_yesterday: 'Hier',
    disc_age_days_ago: 'Il y a {n} jours',
    disc_you_receive: 'Vous recevrez',
    disc_on_paid: 'sur {total} payés',
    disc_i_can_do_it: 'Je peux transporter pour cette personne',
    prof_not_found: 'Profil introuvable',
    prof_not_found_desc: 'Ce voyageur n\'existe plus ou son profil a été supprimé.',
    prof_back_to_travelers: 'Retour aux voyageurs',
    prof_traveler: 'Voyageur',
    prof_choose_category: 'Choisissez une catégorie d\'objet',
    prof_error_occurred: 'Une erreur est survenue',
    prof_identity_verified: 'Identité vérifiée',
    prof_transports_done_one: 'transport effectué',
    prof_transports_done_other: 'transports effectués',
    prof_verifications: 'Vérifications',
    prof_identity_verified_hint: 'Pièce d\'identité + selfie',
    prof_email_confirmed: 'Email confirmé',
    prof_email_confirmed_hint: 'Adresse vérifiée à l\'inscription',
    prof_member_since: 'Membre depuis {year}',
    prof_member_recent: 'Membre récent',
    prof_account_age_hint: 'Ancienneté du compte',
    prof_new_traveler: 'Nouveau voyageur',
    prof_experienced_traveler: 'Voyageur expérimenté',
    prof_trusted_traveler: 'Voyageur en confiance',
    prof_transports_made_one: '{count} transport réalisé',
    prof_transports_made_other: '{count} transports réalisés',
    prof_open_trips: 'Trajets ouverts',
    prof_no_open_trips: '{name} n\'a aucun trajet ouvert pour le moment.',
    prof_starting_from: 'Prix',
    prof_jibly_protection_included: 'frais de service inclus',
    prof_book_this_trip: 'Réserver ce trajet',
    prof_booking_step_1: 'Réservation · Étape 1/2',
    prof_what_to_send: 'Que voulez-vous envoyer ?',
    prof_fill_to_continue: 'Choisissez une catégorie et décrivez votre colis pour continuer.',
    prof_description_optional: 'Description (optionnel)',
    prof_description_placeholder: 'Ex: un trousseau de clés, une enveloppe avec des documents…',
    prof_payment_detail: 'Détail du paiement',
    prof_traveler_compensation: 'Compensation voyageur',
    prof_jibly_protection_fee: 'Frais de service Jibly',
    prof_total: 'Total',
    prof_no_immediate_charge: 'Pas de débit immédiat.',
    prof_no_immediate_charge_desc: 'Votre carte sera autorisée mais le paiement ne sera prélevé qu\'une fois le voyageur d\'accord.',
    prof_cancel: 'Annuler',
    prof_continue_to_payment: 'Continuer vers le paiement',
    prof_payment_step_2: 'Paiement · Étape 2/2',
    prof_modify: 'Modifier',
    prof_saving_booking: 'Enregistrement de votre réservation…',
    prof_payment_authorized: 'Paiement autorisé',
    prof_payment_authorized_desc_before: 'Votre carte a été autorisée pour',
    prof_payment_authorized_desc_after: '. Le voyageur sera notifié et vous recevrez sa décision rapidement. Aucun débit n\'a encore été effectué.',
    prof_view_my_space: 'Voir mon espace',
    prof_close: 'Fermer',
    pay_success_title: 'Paiement accepté',
    pay_success_text: 'Votre envoi est enregistré dans votre espace.',
    pay_success_cta: 'Voir mon espace',
    env_success_subtitle: 'On vous prévient dès qu\'un voyageur correspond à votre trajet.',
    env_choose_subtitle: 'Réservez un voyageur disponible, ou publiez une demande publique.',
    env_fill_route_prompt: 'Remplissez la route et la date pour découvrir les voyageurs disponibles.',
    env_searching_travelers: 'Recherche de voyageurs…',
    env_travelers_available_one: '1 voyageur disponible',
    env_travelers_available_other: '{count} voyageurs disponibles',
    env_before_date: 'avant le {date}',
    env_more_travelers: 'Et {count} autres voyageurs…',
    env_none_suitable: 'Aucun ne me convient ?',
    env_publish_public_request: 'Publier une demande publique',
    env_no_traveler_on_route: 'Aucun voyageur sur {from} → {to}',
    env_nearby_routes_intro: 'Mais voici les voyageurs sur des routes proches :',
    env_alternatives_title: 'Alternatives proches',
    env_tier_from_country: 'Départ ailleurs en {country}, arrivée à {city}',
    env_tier_to_country: 'Départ de {city}, arrivée ailleurs en {country}',
    env_tier_both_country: 'Ailleurs en {from} → ailleurs en {to}',
    env_traveler_count_one: '· 1 voyageur',
    env_traveler_count_other: '· {count} voyageurs',
    env_no_traveler_this_route: 'Aucun voyageur sur cette route',
    env_no_traveler_publish_hint: 'Publiez votre demande gratuitement : les voyageurs qui passeront par cette route la verront et pourront vous proposer leur aide. Vous ne payez que si vous acceptez une proposition.',
    env_publish_free_title: 'Publiez votre demande gratuitement',
    env_publish_free_cta: 'Publier ma demande',
    env_back_to_travelers: 'Retour aux voyageurs',
    env_public_request_title: 'Publier une demande publique',
    env_public_request_subtitle: 'Nous vous notifierons dès qu\'un voyageur propose son aide.',
    env_creation_failed: 'Échec de la création. Contactez le support.',
    env_describe_parcel: 'Décrire le colis',
    env_confirm_payment: 'Confirmer le paiement',
    env_book_traveler: 'Réserver {name}',
    env_fixed_price: 'Prix fixé',
    env_close: 'Fermer',
    env_parcel_category: 'Catégorie du colis',
    env_description_label: 'Description',
    env_description_placeholder: 'Souhaitez-vous donner plus de détails ?',
    env_protection_title: 'Paiement sécurisé',
    env_protection_desc: 'Le paiement est sécurisé : le voyageur est payé après confirmation de la livraison, ou 3 jours après une preuve de livraison si personne ne signale de problème.',
    env_continue_to_payment: 'Continuer vers le paiement',
    env_traveler_default: 'Voyageur',
    env_traveler_default_def: 'Le voyageur',
    env_trips_completed: '· {count} trajets',
    env_book: 'Réserver',
    voy_subtitle: 'Trouvez un colis à transporter sur votre vol, ou publiez votre trajet.',
    voy_proposals_sent_one: '1 proposition envoyée',
    voy_proposals_sent_other: '{count} propositions envoyées',
    voy_proposals_recap_hint: 'Vous pouvez continuer à proposer votre aide à d\'autres expéditeurs ci-dessous.',
    voy_see_my_proposals: 'Voir mes propositions',
    voy_flight_details: 'Détails du vol',
    voy_flight_details_required_propose: 'requis pour proposer votre aide',
    voy_flight_details_required_trust: 'obligatoire pour la confiance',
    voy_flight_number_label: 'Numéro de vol (facultatif)',
    voy_flight_number_invalid: 'Format invalide. Ex: AF1234, RAM 451',
    voy_flight_number_invalid_to: 'Format invalide. Ex: AF1234, RAM 451, TO 8231',
    voy_time_optional: 'Heure de départ',
    voy_airport_codes_hide: 'Masquer les codes aéroports',
    voy_airport_codes_add: 'Ajouter les codes aéroports',
    voy_one_way: 'Aller simple',
    voy_round_trip: 'Aller-retour',
    voy_return_date_label: 'Date retour',
    voy_leg_outbound: 'Aller',
    voy_leg_return: 'Retour',
    voy_leg_none: 'Aucun colis sur ce trajet pour le moment.',
    voy_nearby_toggle: 'Je peux récupérer / déposer dans des villes proches',
    voy_nearby_hint: 'Ajoutez les villes autour de votre départ et de votre arrivée : les expéditeurs de ces villes verront votre trajet.',
    voy_nearby_pickup_label: 'Je peux aussi récupérer à',
    voy_nearby_dropoff_label: 'Je peux aussi déposer à',
    voy_nearby_add: '+ Ajouter une ville',
    voy_nearby_around: 'Autour de {city}',
    trip_nearby_badge: '+ villes proches',
    trip_nearby_pickup: 'Récupère aussi à :',
    trip_nearby_dropoff: 'Dépose aussi à :',
    voy_nearby_note_from: 'Récupération',
    voy_nearby_note_to: 'Dépôt',
    voy_nearby_note_from_rt: "Récupération à l'aller · dépôt au retour",
    voy_nearby_note_to_rt: "Dépôt à l'aller · récupération au retour",
    voy_nearby_remove: 'Retirer {city}',
    voy_optional_paren: '(optionnel)',
    voy_airport_departure: 'Aéroport départ',
    voy_airport_arrival: 'Aéroport arrivée',
    voy_fill_route_prompt: 'Remplissez la route et la date pour découvrir les colis à transporter.',
    voy_searching_parcels: 'Recherche de colis…',
    voy_senders_searching_one: '1 expéditeur cherche un voyageur',
    voy_senders_searching_other: '{count} expéditeurs cherchent un voyageur',
    voy_on_your_route: 'sur votre route',
    voy_more_requests: 'Et {count} autres demandes…',
    voy_also_visible_prompt: 'Vous voulez aussi être visible pour d\'autres ?',
    voy_publish_trip: 'Publier mon trajet',
    voy_no_parcels_title: 'Aucun colis sur cette route pour l\'instant',
    voy_no_parcels_text: 'Publiez votre trajet - les expéditeurs qui en ont besoin vous trouveront.',
    voy_back_to_parcels: 'Retour aux colis',
    voy_publish_trip_subtitle: 'Les expéditeurs pourront vous proposer des colis sur ce vol.',
    voy_flight_date_label: 'Date de mon vol',
    voy_sender_fallback: 'Expéditeur',
    voy_sender_fallback_def: 'L\'expéditeur',
    voy_proposal_sent: 'Proposition envoyée',
    voy_awaiting_response: '· en attente de la réponse de {name}',
    voy_locked: 'Verrouillé',
    voy_before_the: '· avant le',
    voy_before_the_lc: 'avant le',
    voy_net_for_you: 'net pour vous',
    voy_propose: 'Proposer',
    voy_propose_title: 'Proposer mon aide',
    voy_propose_title_need_flight: 'Renseignez d\'abord votre numéro de vol et l\'heure de départ',
    voy_help_sender: 'Aider {name}',
    voy_you_will_receive: 'Vous recevrez',
    voy_close: 'Fermer',
    voy_what_to_transport: 'Ce qu\'on vous demande de transporter',
    voy_message_label: 'Message à l\'expéditeur (optionnel)',
    voy_message_placeholder: 'Bonjour, je voyage exactement sur cette route et serais ravi de transporter votre colis…',
    voy_how_it_works_next: 'Comment ça marche ensuite',
    voy_how_it_works_text: '{name} reçoit votre proposition. S\'il / elle accepte, il / elle paie et le montant est bloqué. Vous serez crédité une fois la livraison confirmée.',
    voy_cancel: 'Annuler',
    voy_send_proposal: 'Envoyer ma proposition',
    voy_send_failed: 'Échec de l\'envoi. Réessayez.',

    how_title: 'Comment ça marche',
    how_subtitle: 'Trois étapes, c\'est tout.',
    how_step1_title: 'Publiez',
    how_step1_text: 'Décrivez ce que vous voulez envoyer.',
    how_step2_title: 'Matchez',
    how_step2_text: 'Choisissez un voyageur vérifié.',
    how_step3_title: 'Recevez',
    how_step3_text: 'Suivez votre envoi de bout en bout.',

    travelers_title: 'Des voyageurs prêts à aider',
    travelers_subtitle: 'Réels, vérifiés, bien notés.',
    travelers_see_all: 'Tout voir',
    travelers_trips: 'trajets',

    trust_identity: 'Identité vérifiée',
    trust_data: 'Données protégées',
    trust_messaging: 'Messagerie sécurisée',
    trust_support: 'Support 7/7',
    home_trust_title: 'Quatre piliers, une promesse simple.',

    testimonial_quote: 'J\'ai envoyé les papiers de ma mère depuis Bruxelles. Reçus en 36h. Une magie.',
    testimonial_author: 'Salma - Casablanca',
    hiw_send_title: 'Comment envoyer votre objet',
    hiw_send_1: 'Chaque voyageur affiche son prix. Choisissez celui qui vous convient, ou publiez votre demande avec votre propre budget.',
    hiw_send_2: 'Réservez et payez en sécurité. L\'argent est bloqué jusqu\'à la livraison.',
    hiw_send_3: 'Remettez votre objet avec un code. À la livraison, le voyageur est payé.',
    hiw_send_cta: 'Envoyer un objet',
    hiw_transport_title: 'Comment transporter un objet',
    hiw_transport_1: 'Annoncez votre vol et fixez le prix que vous voulez recevoir. Vous décidez, pas Jibly.',
    hiw_transport_2: 'Acceptez et emportez l\'objet. Vous devez toujours l\'inspecter avant de partir.',
    hiw_transport_3: 'Livrez avec un code et recevez votre paiement.',
    hiw_transport_cta: 'Proposer un trajet',
    hiw_eyebrow: 'Comment ça marche',
    hiw_send_s1t: 'Comparez les prix',
    hiw_send_s2t: 'Réservez en sécurité',
    hiw_send_s3t: 'Recevez votre colis',
    hiw_transport_s1t: 'Fixez votre prix',
    hiw_transport_s2t: 'Emportez l\'objet',
    hiw_transport_s3t: 'Livrez et soyez payé',

    cta_ready: 'Prêt à commencer ?',
    cta_subtitle: 'Publiez votre demande en 2 minutes.',
    cta_send_btn: 'Envoyer quelque chose',
    cta_travel_btn: 'Je voyage bientôt',

    send_title: 'Envoyer quelque chose',
    send_subtitle: 'Cela prend 2 minutes.',
    send_step_route: 'Trajet',
    send_step_item: 'Objet',
    send_step_details: 'Détails',
    send_step_confirm: 'Confirmation',
    send_route_title: 'D\'où vers où ?',
    send_label_from: 'Départ',
    send_label_to: 'Arrivée',
    send_placeholder_from: 'Choisir la ville de départ',
    send_placeholder_to: 'Choisir la ville d\'arrivée',
    send_label_date: 'Date souhaitée',
    send_item_title: 'Qu\'envoyez-vous / recevez-vous ?',
    send_item_name_label: 'Intitulé du colis',
    send_item_name_placeholder: 'Ex : clé de ma maison, acte de naissance, médicaments…',
    send_label_description: 'Description',
    send_placeholder_description: 'Ex : acte de naissance, dans une enveloppe non fermée',
    send_recipient_label: 'Qui récupère le colis à l\'arrivée ?',
    send_recipient_me: 'Moi',
    send_recipient_other: 'Quelqu\'un d\'autre',
    send_recipient_rel_label: 'Qui est cette personne pour vous ?',
    send_recipient_rel_placeholder: 'Ex : ma mère, mon frère, une amie',
    send_recipient_code_notice:
      'À la livraison, c\'est cette personne qui donne le code au voyageur. Vous recevrez ce code — pensez à le lui transmettre, sinon la livraison ne peut pas être validée.',
    send_prescription_required: 'Ordonnance obligatoire',
    send_upload_prescription: 'Téléverser l\'ordonnance',
    send_forbidden_title: 'Objets interdits',
    send_details_title: 'Quand et combien ?',
    send_label_urgency: 'Urgence',
    send_label_budget: 'Budget proposé',
    send_budget_hint_low: 'En dessous de 15 €, peu de voyageurs accepteront votre colis et vous risquez de ne pas trouver de correspondance. Vous restez libre de publier au montant de votre choix.',
    send_confirm_title: 'Tout est bon ?',
    send_recap_route: 'Trajet',
    send_recap_date: 'Date',
    send_recap_item: 'Objet',
    send_recap_urgency: 'Urgence',
    send_recap_budget: 'Budget',
    send_terms: 'J\'accepte que Jibly est une plateforme de mise en relation. Je suis responsable de vérifier que mon objet est autorisé.',
    send_publish: 'Publier',
    send_success_title: 'C\'est publié !',
    send_success_text: 'On vous prévient dès qu\'un voyageur correspond à votre trajet.',
    send_success_see_travelers: 'Voir les voyageurs',
    send_success_back: 'Retour à l\'accueil',

    trip_title: 'Je voyage bientôt',
    trip_subtitle: 'Aidez quelqu\'un, gagnez un peu en chemin.',
    trip_step_route: 'Trajet',
    trip_step_space: 'Espace',
    trip_step_identity: 'Identité',
    trip_step_validation: 'Validation',
    trip_route_title: 'Votre trajet',
    trip_label_time: 'Heure de départ',
    trip_space_title: 'Que pouvez-vous transporter ?',
    trip_label_min_comp: 'Compensation minimum acceptée',
    trip_min_comp_hint: 'Vous recevrez ce montant exactement, une fois la livraison confirmée.',
    trip_min_comp_hint_band: 'Entre 15 et 20 €, vous avez le plus de chances de trouver un expéditeur. Vous recevrez ce montant exactement.',
    trip_min_comp_hint_high: 'Au-delà de 30 €, peu d’expéditeurs acceptent. Les trajets qui aboutissent se situent surtout entre 15 et 20 €.',
    trip_accepted_categories_label: 'Ce que vous acceptez de transporter',
    trip_accepted_categories_hint: 'Sélectionnez ce avec quoi vous êtes à l\'aise. Vous pourrez toujours refuser à la livraison.',
    trip_identity_title: 'Vérifier votre identité',
    trip_identity_subtitle: 'Optionnel mais recommandé. Les profils vérifiés reçoivent 3× plus de demandes.',
    trip_identity_benefit_1: 'Badge "Identité vérifiée" sur votre profil',
    trip_identity_benefit_2: 'Plus de visibilité',
    trip_identity_benefit_3: 'Communauté plus rassurée',
    trip_upload_id: 'Téléverser une pièce d\'identité',
    trip_validation_title: 'Vos engagements',
    trip_engagement_1: 'Je transporte uniquement des objets autorisés',
    trip_engagement_2: 'Je vérifie le contenu avant le départ',
    trip_engagement_3: 'Je traite les envois avec soin et confidentialité',
    trip_engagement_4: 'Je remets l\'objet à la bonne personne',
    trip_engagement_terms: 'Je m\'engage à respecter ces règles et j\'accepte les conditions d\'utilisation de Jibly.',
    trip_publish: 'Publier mon trajet',
    trip_success_title: 'Bon voyage ✈️',
    trip_success_text: 'Votre trajet est publié. On vous prévient si quelqu\'un veut envoyer quelque chose.',

    matches_title: 'Voyageurs disponibles',
    matches_subtitle: 'personnes prêtes à aider.',
    matches_empty_title: 'Aucun voyageur pour le moment',
    matches_empty_text: 'Publiez votre demande, on vous prévient dès qu\'un voyageur passe.',
    matches_empty_filtered: 'Aucun voyageur ne correspond à ces filtres. Essayez d\'élargir.',
    matches_total: 'au total',
    matches_filters: 'Filtres',
    matches_filter_from: 'Départ',
    matches_filter_to: 'Arrivée',
    matches_filter_before: 'Avant le',
    matches_filter_max_price: 'Budget max',
    matches_filter_verified: 'Identité vérifiée',
    matches_filter_clear: 'Effacer les filtres',
    matches_publish_btn: 'Publier ma demande',
    matches_from: 'Départ',
    matches_to: 'Arrivée',
    matches_contact: 'Contacter',
    matches_min: 'Prix',

    trust_eyebrow: 'Sécurité & confiance',
    trust_hero_title: 'Voyagez serein, envoyez en confiance',
    trust_hero_subtitle: 'Jibly met en relation des voyageurs et des expéditeurs vérifiés pour de petits envois personnels.',
    trust_intent_title: 'Une plateforme, pas un transporteur',
    trust_intent_text: 'Jibly n\'achemine rien physiquement. Nous facilitons la rencontre. Ce sont les voyageurs qui décident, en conscience, ce qu\'ils acceptent de transporter.',
    trust_faq_title: 'Vos questions, nos réponses',

    trust_q1_question: 'Que puis-je envoyer ?',
    trust_q1_intro: 'Jibly est pensé pour les petits objets personnels :',
    trust_q1_item_1: 'Documents administratifs',
    trust_q1_item_2: 'Clés oubliées',
    trust_q1_item_3: 'Affaires personnelles laissées derrière soi',
    trust_q1_item_4: 'Petits objets du quotidien',
    trust_q1_note: 'Tout objet illégal, dangereux, suspect ou interdit par la loi est strictement exclu.',

    trust_q2_question: 'Le voyageur vérifie-t-il l\'objet ?',
    trust_q2_text: 'Oui, toujours. Avant d\'accepter, le voyageur doit pouvoir voir ce qu\'il / elle va transporter. Un médicament peut rester dans son emballage d\'origine du fabricant — ce qui compte, c\'est que le voyageur voie de quoi il s\'agit. En revanche, il ne doit jamais accepter un colis opaque ou refermé qu\'il ne peut pas vérifier.',

    trust_q3_question: 'Qui est responsable de l\'objet transporté ?',
    trust_q3_text: 'L\'expéditeur et le voyageur sont co-responsables de l\'échange. Ils doivent respecter les règles des compagnies aériennes, des aéroports, des douanes et des lois locales. Jibly est une plateforme de mise en relation, et ne transporte aucun objet.',

    trust_q4_question: 'Puis-je transporter des médicaments ?',
    trust_q4_text: 'Certains médicaments sont réglementés selon les pays. Un voyageur ne devrait accepter des médicaments que s\'ils sont légalement autorisés, accompagnés d\'une ordonnance valide ou des documents adéquats.',

    trust_q5_question: 'Comment Jibly construit la confiance ?',
    trust_q5_intro: 'Plusieurs garde-fous, pensés pour vous rassurer :',
    trust_q5_item_1: 'Profils vérifiés (email, identité)',
    trust_q5_item_2: 'Historique des trajets effectués',
    trust_q5_item_3: 'Notes et avis après chaque échange',
    trust_q5_item_4: 'Une communauté responsable et solidaire',

    trust_q6_question: 'Quels objets sont interdits ?',
    trust_q6_intro: 'Pour la sécurité de tous, les objets suivants n\'ont pas leur place sur Jibly :',
    trust_q6_item_1: 'Substances illégales',
    trust_q6_item_2: 'Armes ou objets dangereux',
    trust_q6_item_3: 'Produits inflammables ou toxiques',
    trust_q6_item_4: 'Colis non identifiés ou scellés sans explication',
    trust_q6_item_5: 'Contrefaçons',
    trust_q6_item_6: 'Tout objet interdit par les douanes ou les compagnies aériennes',

    trust_footer_title: 'Une question avant de vous lancer ?',
    trust_footer_text: 'Notre équipe répond sous 24h. Et vous pouvez signaler un comportement à tout moment.',
    trust_footer_cta: 'Publier une demande',

    me_title: 'Mon espace',
    me_tab_overview: 'Aperçu',
    me_tab_requests: 'Mes envois',
    me_tab_trips: 'Mes trajets',
    me_tab_matches: 'Mises en relation',
    me_tab_profile: 'Profil',
    me_stats_active: 'Demandes actives',
    me_stats_pending: 'En attente',
    me_stats_earned: 'Gagné',
    me_stats_completed: 'Livraisons',
    me_section_my_requests: 'Mes envois publiés',
    me_section_my_trips: 'Mes trajets publiés',
    me_section_pending_matches: 'Demandes en attente',
    me_section_active: 'Livraisons en cours',
    me_section_completed: 'Livraisons terminées',
    me_section_profile: 'Mon profil',
    me_empty_requests: 'Aucun envoi pour le moment.',
    me_empty_trips: 'Aucun trajet pour le moment.',
    me_empty_matches: 'Aucune mise en relation en attente.',
    me_new_request: 'Nouveau envoi',
    me_new_trip: 'Nouveau trajet',
    me_status_pending: 'En attente',
    me_status_open: 'Ouvert',
    me_status_matched: 'Matché',
    me_status_in_transit: 'En cours',
    me_status_completed: 'Terminé',
    me_status_cancelled: 'Annulé',
    me_payment_pending: 'Paiement en attente',
    me_payment_held: 'Bloqué',
    me_payment_released: 'Versé',
    me_profile_name: 'Nom complet',
    me_profile_email: 'Email',
    me_profile_phone: 'Téléphone',
    me_profile_verification: 'Vérification',
    me_profile_verify_now: 'Vérifier mon identité',

    common_back: 'Précédent',
    common_next: 'Suivant',
    common_cancel: 'Annuler',
    common_close: 'Fermer',
    gate_identity_required:
      'Vérifiez votre identité pour continuer. Obligatoire avant de réserver, de proposer votre aide ou d’accepter une demande. Pièce d’identité + selfie, gratuit et chiffré par Stripe.',
    verify_to_accept_title: 'Vérifiez votre identité pour continuer',
    gate_identity_accept:
      'Quelqu’un veut vous confier un envoi. Pour accepter, vérifiez d’abord votre identité : pièce d’identité + selfie, en 2 minutes avec Stripe. Gratuit et chiffré.',
    identity_reminder_title: 'Votre trajet sera publié tout de suite',
    identity_reminder_body:
      'Mais dès qu’un expéditeur voudra vous confier un envoi, il faudra vérifier votre identité avec Stripe (pièce d’identité + selfie) avant de pouvoir accepter. Nous vous conseillons de le faire maintenant : 2 minutes, et votre profil inspire plus confiance.',
    identity_reminder_cta: 'Vérifier mon identité maintenant',
    common_save: 'Enregistrer',
    common_loading: 'Chargement...',
    common_optional: 'optionnel',
    common_eur: '€',
    common_message: 'Message',
    common_search_placeholder: 'Rechercher une ville ou un pays...',
    common_no_results: 'Aucune ville trouvée',
    common_clear: 'Effacer',

    picker_country_placeholder: 'Pays',
    picker_city_placeholder: 'Ville',
    picker_place_placeholder: 'Ville, pays',
    picker_use_custom: 'Utiliser « {q} »',
    picker_no_place: 'Aucun lieu trouvé',
    picker_country_input_placeholder: 'Tapez le pays…',
    picker_city_input_placeholder: 'Tapez la ville…',
    picker_search_country: 'Rechercher un pays ou une ville…',
    picker_search_city: 'Rechercher une ville…',
    picker_cities_label: 'Villes',
    picker_locate: 'Me localiser',
    picker_locating: 'Localisation…',
    picker_other_country: 'Autre pays - saisir manuellement',
    picker_other_city: 'Autre ville - saisir manuellement',
    picker_geo_unavailable: 'Géolocalisation indisponible.',
    picker_geo_denied: 'Position refusée. Choisis ton pays manuellement.',
    picker_back_countries: 'Revenir à la liste des pays',
    picker_back_cities: 'Revenir à la liste des villes',
    error_same_route: 'Le départ et l’arrivée doivent être différents.',

   cat_documents: 'Documents',
    cat_documents_desc: 'Papiers, contrats, attestations',
    cat_keys: 'Clés',
    cat_keys_desc: 'Logement, voiture',
    cat_small: 'Petits objets',
    cat_small_desc: 'Lunettes, livre, souvenirs',
    cat_clothes: 'Vêtements',
    cat_clothes_desc: 'Habits, accessoires, chaussures',
    cat_electronics: 'Électronique légère',
    cat_electronics_desc: 'Chargeurs, câbles, écouteurs',
    cat_otc: 'Médicaments en vente libre',
    cat_otc_desc: 'Doliprane, vitamines (sans ordonnance)',
    send_certify_label: 'Je certifie que l\'objet décrit est légal, qu\'il correspond exactement à la description et aux photos fournies, et qu\'il peut être transporté légalement dans le pays de départ, le pays d\'arrivée et selon les règles de la compagnie aérienne. Je comprends que le voyageur devra inspecter l\'objet et pourra refuser de le transporter en cas de doute.',
    send_certify_otc_disclaimer: 'Les médicaments doivent être SANS ordonnance, dans leur emballage d\'origine du fabricant, max 2 unités. Le voyageur doit pouvoir voir de quoi il s\'agit. J\'assume la responsabilité légale du contenu.',
    safety_vague_desc: 'Merci de décrire précisément l\'objet. Le voyageur doit savoir exactement ce qu\'il / elle transporte.',
    safety_sensitive_alert: 'Cet objet peut être réglementé selon le pays, la compagnie aérienne ou la douane. Le voyageur doit pouvoir vérifier le contenu et refuser sans pénalité.',
    trip_verify_content_label: 'J\'ai vérifié le contenu avant d\'accepter de le transporter.',
    urgency_standard: 'Standard',
    urgency_standard_hint: '2 semaines',
    urgency_fast: 'Rapide',
    urgency_fast_hint: '7 jours',
    urgency_urgent: 'Urgent',
    urgency_urgent_hint: '48-72h',

    space_envelope: 'Enveloppe',
    space_envelope_size: 'jusqu\'à 200g',
    space_pouch: 'Pochette',
    space_pouch_size: 'jusqu\'à 500g',
    space_bag: 'Petit objet',
    space_bag_size: 'jusqu\'à 1,5 kg',

    verif_trusted: 'Membre de confiance',
    verif_id: 'Identité vérifiée',
    verif_pending: 'Identité vérifiée avant d\'accepter',
    verif_pending_hint: 'Jibly vérifie sa pièce d\'identité + un selfie avant qu\'il / elle puisse accepter votre colis. Sans cette vérification, la réservation ne peut pas être confirmée.',
    verif_email: 'Email confirmé',
    verif_none: 'Non vérifié',

    footer_tagline: 'Une communauté de voyageurs vérifiés, sur vos routes.',
    footer_platform: 'Plateforme',
    footer_trust: 'FAQ - Sérénité',
    footer_community: 'Communauté',

    admin_badge: 'Admin',
    admin_title: 'Modération',
    admin_tab_overview: 'Vue d\'ensemble',
    admin_tab_requests: 'Demandes',
    admin_tab_trips: 'Trajets',
    admin_tab_reports: 'Signalements',
    admin_tab_users: 'Utilisateurs',
    admin_tab_matches: 'Mises en relation',
    admin_kpi_active_requests: 'Demandes actives',
    admin_kpi_weekly_trips: 'Trajets cette semaine',
    admin_kpi_matches: 'Matches réussis',
    admin_kpi_open_reports: 'Signalements ouverts',
    admin_recent_activity: 'Activité récente',
    admin_queue: 'File d\'attente',
    admin_col_sender: 'Expéditeur',
    admin_col_traveler: 'Voyageur',
    admin_col_route: 'Trajet',
    admin_col_category: 'Catégorie',
    admin_col_date: 'Date',
    admin_col_action: 'Action',
    admin_col_space: 'Espace',
    admin_col_compensation: 'Compensation',
    admin_col_status: 'Statut',
    admin_col_amount: 'Montant',
    admin_action_approve: 'Approuver',
    admin_action_reject: 'Rejeter',
    admin_action_review: 'Examiner',
    admin_action_ignore: 'Ignorer',
    admin_status_accepted: 'accepté',
    admin_status_in_progress: 'en cours',
    admin_status_delivered: 'livré',
    admin_report_by: 'Par',
    admin_report_concerns: 'concerne',
    admin_severity_high: 'élevée',
    admin_severity_medium: 'moyenne',
    admin_trips_count: 'trajets',
    admin_starts_at: 'prix',
    admin_ago_min: 'il y a {n} min',
    admin_ago_hour: 'il y a {n}h',
    admin_activity_trip_validated: 'Yasmine B. - trajet validé',
    admin_activity_new_request: 'Nouvelle demande de Lila M.',
    admin_activity_report: 'Signalement #4821',
    admin_activity_id_verified: 'Karim T. - ID vérifié',

    auth_login_title: 'Bon retour.',
    auth_login_subtitle: 'Connectez-vous pour gérer vos trajets et envois.',
    auth_signup_title: 'Créez votre compte.',
    auth_signup_subtitle: 'Quelques secondes, et vous y êtes.',
    auth_email: 'Email',
    auth_password: 'Mot de passe',
    auth_password_hint: '8 caractères minimum.',
    auth_password_show: 'Afficher le mot de passe',
    auth_password_hide: 'Masquer le mot de passe',
    auth_full_name: 'Nom complet',
    auth_login_btn: 'Se connecter',
    auth_signup_btn: 'Créer un compte',
    auth_send_magic: 'Envoyer le lien magique',
    auth_tab_password: 'Mot de passe',
    auth_tab_magic: 'Lien magique',
    auth_magic_sent_title: 'Lien envoyé.',
    auth_magic_sent_text: 'Ouvrez votre boîte mail. Lien envoyé à',
    auth_check_email_title: 'Confirmez votre email.',
    auth_check_email_text: 'Un email de confirmation a été envoyé à',
    auth_no_account: 'Pas encore de compte ?',
    auth_has_account: 'Déjà inscrit ?',
    auth_signup_link: 'Créer un compte',
    auth_login_link: 'Se connecter',
    auth_logout: 'Se déconnecter',
    account_danger_zone: 'Zone sensible',
    account_delete_title: 'Supprimer mon compte',
    account_delete_text: 'Cette action est définitive. Vos trajets, demandes et messages seront supprimés.',
    account_delete_btn: 'Supprimer mon compte',
    account_delete_confirm_title: 'Vraiment supprimer votre compte ?',
    account_delete_confirm_text: 'Pour confirmer, tapez',
    account_delete_confirm_btn: 'Oui, supprimer définitivement',
    account_delete_cancel: 'Annuler',
    account_delete_typing_label: 'Tapez le mot ci-dessus pour confirmer',
    account_delete_typing_placeholder: 'supprimer',
    auth_error_generic: 'Une erreur est survenue. Réessayez.',
    auth_login_required: 'Connectez-vous pour accéder à cette page.',
    loading: 'Chargement…',
    empty_my_requests: 'Aucun envoi pour le moment.',
    empty_my_trips: 'Aucun trajet pour le moment.',
    empty_open_trips: 'Aucun voyageur disponible pour cet itinéraire.',

    // Notifications dropdown
    notif_mark_all_read: 'Tout marquer lu',
    notif_empty: 'Aucune notification pour le moment.',
    notif_see_all: 'Voir toutes les notifications',
    notif_view_details: 'Voir les détails',
    notif_my_messages: 'Mes messages',
    notif_time_now: 'à l\'instant',
    notif_time_min: 'il y a {n} min',
    notif_time_hour: 'il y a {n} h',
    notif_time_day: 'il y a {n} j',

    // Chat
    chat_qr_address_label: '📍 Adresse',
    chat_qr_address_text: 'Voici l\'adresse : ',
    chat_qr_parcel_label: '📦 Le colis',
    chat_qr_parcel_text: 'À propos du colis : ',
    chat_qr_arriving_label: '🕐 J\'arrive bientôt',
    chat_qr_arriving_text: 'J\'arrive bientôt 🙂',
    chat_qr_code_label: '🔑 Code de remise',
    chat_qr_code_text: 'Quel est le code de remise ?',
    chat_traceability_notice:
      'Gardez vos échanges sur Jibly : c\'est ce qui nous permet d\'assurer le suivi du colis et de vous protéger en cas de litige.',
    chat_code_hint_handover_sender:
      'Quand vous remettez le colis à {name}, il / elle vous donne un code à 4 chiffres : saisissez-le.',
    chat_code_hint_handover_traveler:
      'Quand {name} vous remet le colis, donnez-lui votre code à 4 chiffres.',
    chat_code_hint_delivery_traveler:
      'À la livraison, le destinataire vous donne un code à 4 chiffres : saisissez-le.',
    chat_code_hint_delivery_sender:
      'À la livraison, vous (ou votre proche qui réceptionne) donnez le code de livraison à {name}.',
    chat_empty_line1: 'Pas encore de message.',
    chat_empty_line2: 'Dites bonjour à {name} 👋',
    chat_input_placeholder: 'Écrire à {name}…',
    chat_load_error: 'Échec du chargement',
    chat_no_email: 'Pour votre sécurité, les adresses e-mail ne peuvent pas être envoyées ici. Gardez les échanges sur Jibly : c’est ce qui nous permet d’intervenir en cas de problème.',
    chat_no_phone: 'Pour votre sécurité, les numéros de téléphone ne peuvent pas être envoyés ici. Gardez les échanges sur Jibly : c’est ce qui nous permet d’intervenir en cas de problème.',
    chat_send_error: 'Échec de l\'envoi',
    chat_send_error_retry: 'Échec de l\'envoi. Réessayez.',
    chat_close: 'Fermer',
    chat_send: 'Envoyer',
    chat_hide: 'Masquer',

    // Trust / FAQ page
    tp_hero_badge: 'Sérénité Jibly',
    tp_hero_title: 'Voyagez et envoyez',
    tp_hero_title_accent: 'en toute confiance.',
    tp_hero_subtitle: 'Jibly n\'est pas un transporteur comme DHL. C\'est une plateforme qui met en relation des particuliers - avec toutes les garanties d\'une vraie marketplace.',
    tp_how_eyebrow: 'Comment ça marche',
    tp_how_title: 'Trois étapes simples',
    tp_how_step1_title: 'Trouvez un voyageur',
    tp_how_step1_body: 'Publiez votre demande ou contactez directement un voyageur dont le trajet correspond à vos besoins.',
    tp_how_step2_title: 'Réservez en sécurité',
    tp_how_step2_body: 'Votre paiement est bloqué sur la plateforme. Le voyageur ne reçoit l\'argent qu\'une fois la livraison confirmée.',
    tp_how_step3_title: 'Recevez votre colis',
    tp_how_step3_body: 'Le voyageur livre en main propre. Vous confirmez la réception via un code unique - c\'est cela qui libère le paiement.',
    tp_pay_eyebrow: 'Paiement sécurisé',
    tp_pay_title: 'Votre argent reste',
    tp_pay_title_line2: 'en sécurité.',
    tp_pay_body: 'Votre paiement est bloqué sur la plateforme dès la réservation. Le voyageur ne reçoit l\'argent qu\'une fois la livraison confirmée par vous-même via un code unique à 4 chiffres.',
    tp_pay_stripe_badge: 'Géré par Stripe - leader mondial des paiements',
    tp_pay_step1: 'Réservation confirmée',
    tp_pay_step2: 'Remise en main propre',
    tp_pay_step3: 'En transport',
    tp_pay_step4: 'Livraison confirmée',
    tp_pay_step5: 'Paiement versé',
    tp_pay_footnote: '🔒 Votre paiement est sécurisé jusqu\'à la confirmation de la livraison.',
    tp_pillars_eyebrow: 'Comment ça vous protège',
    tp_pillars_title: 'Quatre piliers de sécurité',
    tp_pillar1_title: 'Identités vérifiées',
    tp_pillar1_body: 'Pièce d\'identité et selfie biométrique via Stripe Identity, pour les expéditeurs comme pour les voyageurs.',
    tp_pillar2_title: 'Paiement sécurisé',
    tp_pillar2_body: 'Le paiement est sécurisé et le voyageur est payé après confirmation de la livraison.',
    tp_pillar3_title: 'Double validation',
    tp_pillar3_body: 'Codes uniques à 4 chiffres pour la remise et la livraison. Pas d\'ambiguïté possible.',
    tp_pillar4_title: 'Assistance en cas de litige',
    tp_pillar4_body: 'Notre équipe peut examiner les signalements et intervenir lorsque nécessaire.',
    tp_allowed_title: 'Tous les objets ne sont pas autorisés.',
    tp_allowed_body: 'Pour protéger nos voyageurs et garantir la conformité aux lois, certaines catégories d\'objets sont strictement interdites (argent liquide, armes, objets de valeur, etc.).',
    tp_allowed_cta: 'Voir la liste complète',
    tp_faq_eyebrow: 'Questions fréquentes',
    tp_faq_title: 'Vos questions, nos réponses',
    tp_faq_q1: 'Jibly transporte-t-il les colis ?',
    tp_faq_a1: 'Non. Jibly est une plateforme qui met en relation des particuliers. Nous ne transportons rien nous-mêmes - ce sont les voyageurs qui effectuent déjà le trajet et qui acceptent de transporter votre colis.',
    tp_faq_q2: 'Comment suis-je protégé ?',
    tp_faq_a2: 'Votre paiement est sécurisé et n\'est versé au voyageur qu\'une fois la livraison confirmée. Si personne ne confirme alors que le voyageur a déposé une preuve de livraison, le paiement est débloqué automatiquement après 3 jours, sauf si vous signalez un problème avant. En cas de souci, vous pouvez ouvrir un signalement depuis votre espace : notre équipe peut l\'examiner et intervenir.',
    tp_faq_q3: 'Que se passe-t-il si quelqu\'un ne respecte pas son engagement ?',
    tp_faq_a3: 'L\'identité de tous nos utilisateurs est vérifiée via Stripe Identity (pièce d\'identité + selfie), ce qui permet de donner suite aux comportements abusifs. Vous pouvez signaler tout problème depuis votre espace : notre équipe examine les signalements et peut restreindre un compte lorsque c\'est justifié.',
    tp_faq_q4: 'Puis-je envoyer n\'importe quel objet ?',
    tp_faq_a4: 'Non. Pour la sécurité de tous, certaines catégories d\'objets sont interdites (argent liquide, bijoux, armes, produits dangereux…). Consultez notre page "Objets autorisés" pour la liste complète.',
    tp_faq_q5: 'Puis-je envoyer un objet de grande valeur ?',
    tp_faq_a5: 'Jibly est conçu pour transporter des objets du quotidien : documents, clés, petits effets personnels, et des médicaments sans ordonnance. Les objets de grande valeur, les bijoux et l\'argent liquide ne sont pas autorisés — voir la page « Objets autorisés ».',
    tp_contact_title: 'Une autre question ?',
    tp_contact_body_before: 'Écrivez-nous à',
    tp_contact_body_after: '- nous vous répondons dès que possible.',
    tp_cta_title: 'Prêt à essayer ?',
    tp_cta_body: 'Rejoignez la communauté de voyageurs et d\'expéditeurs Jibly. Vous ne payez que lorsqu\'un voyageur accepte votre colis.',
    tp_cta_send: 'Envoyer un colis',
    tp_cta_travel: 'Proposer un trajet',

    // CGU + objets-autorises
    cgu_back_home: 'Retour à l\'accueil',
    cgu_badge: 'Conditions Générales d\'Utilisation',
    cgu_title: 'CGU de Jibly',
    cgu_last_updated: 'Dernière mise à jour : {date}',
    cgu_review_note: 'Traduction anglaise fournie à titre indicatif. À faire relire par un professionnel du droit avant tout usage légal.',
    cgu_intro: 'Bienvenue sur Jibly. En utilisant notre plateforme, vous acceptez les conditions décrites ci-dessous. Nous les avons voulues aussi courtes et claires que possible, mais leur lecture est importante pour comprendre vos droits et vos responsabilités.',
    cgu_s1_title: 'Nature de la plateforme',
    cgu_s1_p1: 'Jibly est une plateforme de mise en relation entre des voyageurs (transporteurs occasionnels) et des expéditeurs souhaitant envoyer un objet personnel. Jibly n\'est pas un transporteur, ne manipule physiquement aucun colis, et n\'assume pas la responsabilité du transport lui-même.',
    cgu_s1_p2: 'Le contrat de transport est conclu directement entre l\'expéditeur et le voyageur. Jibly facilite leur rencontre, sécurise le paiement et fournit les outils de communication, mais n\'est pas partie au contrat de transport.',
    cgu_s2_title: 'Inscription et compte',
    cgu_s2_p1: 'L\'inscription est gratuite et réservée aux personnes majeures. Vous vous engagez à fournir des informations exactes (nom, email, téléphone). La vérification d\'identité peut être requise pour certaines fonctionnalités.',
    cgu_s2_p2: 'Vous êtes responsable de la confidentialité de vos identifiants. Tout usage de votre compte est présumé fait par vous.',
    cgu_s3_title: 'Objets autorisés et interdits',
    cgu_s3_p1: 'Jibly fonctionne sur le principe d\'une liste positive : seules les catégories d\'objets explicitement autorisées peuvent être transportées. Tout autre objet est interdit par défaut.',
    cgu_s3_p2: 'Les catégories autorisées sont : documents, clés, objets personnels, vêtements, électronique légère, médicaments en vente libre (sans ordonnance, dans leur emballage d\'origine fermé, max. 2 unités).',
    cgu_s3_p3: 'Sont strictement interdits, sans exception et sans liste exhaustive : espèces, médicaments sur ordonnance, drogues et stupéfiants, armes, contrefaçons, bijoux et objets de luxe (valeur > 500 €), produits dangereux, alcool, tabac et produits réglementés, et tout objet interdit par les douanes ou la législation du pays de départ ou d\'arrivée.',
    cgu_s3_p4_pre: 'La liste complète et illustrée est disponible sur',
    cgu_s3_p4_link: 'la page Objets autorisés',
    cgu_s3_p4_post: '.',
    cgu_s4_title: 'Double déclaration du contenu',
    cgu_s4_p1: 'Avant tout transport, l\'expéditeur et le voyageur doivent chacun certifier le contenu du colis :',
    cgu_s4_li1: 'L\'expéditeur certifie que le contenu décrit est exact et ne contient aucun produit interdit.',
    cgu_s4_li2: 'Le voyageur vérifie le contenu avant d\'accepter de le transporter et reste libre de refuser à tout moment.',
    cgu_s4_p2: 'Toute fausse déclaration engage la responsabilité personnelle de son auteur, y compris sur le plan pénal et douanier.',
    cgu_s5_title: 'Paiement et compensation',
    cgu_s5_p1: 'Le paiement est effectué via Stripe au moment de la réservation et conservé en séquestre par Jibly. Le voyageur reçoit sa compensation uniquement après confirmation de la livraison par l\'expéditeur via le code de livraison.',
    cgu_s5_p2: 'Jibly prélève une commission sur chaque transaction réussie. Le détail du prix est affiché avant validation par chaque partie.',
    cgu_s6_title: 'Codes de remise et de livraison',
    cgu_s6_p1: 'Chaque réservation génère deux codes confidentiels à 4 chiffres : un code de remise (détenu par l\'expéditeur) et un code de livraison (détenu par le voyageur). Ces codes ne doivent jamais être partagés en dehors du moment du rendez-vous physique. Le déblocage du paiement dépend de leur saisie correcte par la partie destinataire.',
    cgu_s7_title: 'Comportements interdits et exclusion',
    cgu_s7_p1: 'Les comportements suivants entraînent la suspension permanente du compte, sans préavis ni remboursement :',
    cgu_s7_li1: 'Transport d\'un objet interdit (cf. article 3)',
    cgu_s7_li2: 'Fausse déclaration de contenu',
    cgu_s7_li3: 'Tentative de paiement en dehors de la plateforme',
    cgu_s7_li4: 'Usurpation d\'identité ou compte multiple frauduleux',
    cgu_s7_li5: 'Harcèlement, menaces, discrimination envers un autre utilisateur',
    cgu_s7_li6: 'Tentative de contournement des codes de remise / livraison',
    cgu_s7_p2: 'En cas d\'infraction, Jibly se réserve le droit de :',
    cgu_s7_li7: 'Suspendre le compte de manière définitive',
    cgu_s7_li8: 'Conserver les preuves (messages, photos, données de compte) à des fins légales',
    cgu_s7_li9: 'Transmettre les informations aux autorités compétentes (police, douanes, justice)',
    cgu_s7_li10: 'Refuser tout remboursement des sommes engagées',
    cgu_s8_title: 'Signalement',
    cgu_s8_p1: 'Tout utilisateur peut signaler un comportement suspect, un colis non conforme, ou une violation de ces conditions via le bouton « Signaler » présent dans l\'application. Les signalements sont traités dans les meilleurs délais et de manière confidentielle.',
    cgu_s9_title: 'Limitation de responsabilité',
    cgu_s9_p1: 'Jibly fait ses meilleurs efforts pour faciliter une expérience sûre, mais ne peut garantir le résultat de chaque transport. La responsabilité de Jibly est limitée aux services qu\'elle fournit directement (mise en relation, séquestre, messagerie).',
    cgu_s9_p2: 'En cas de litige entre un expéditeur et un voyageur, Jibly peut intervenir comme médiateur via la fonction Litige, mais ne se substitue pas à un tribunal. La responsabilité finale du transport, des objets transportés et du respect des lois locales incombe aux utilisateurs.',
    cgu_s10_title: 'Données personnelles',
    cgu_s10_p1: 'Vos données sont traitées conformément au RGPD. Vous pouvez à tout moment exporter ou supprimer vos données via votre espace personnel. Les conversations, transactions et signalements peuvent être conservés jusqu\'à 5 ans pour des raisons légales et de sécurité.',
    cgu_s11_title: 'Modification des conditions',
    cgu_s11_p1: 'Jibly peut faire évoluer ces CGU. Les utilisateurs seront notifiés par email en cas de modification substantielle. La poursuite de l\'utilisation après notification vaut acceptation.',
    cgu_s12_title: 'Droit applicable et juridiction',
    cgu_s12_p1: 'Ces conditions sont soumises au droit français. En cas de litige et à défaut d\'accord amiable, les tribunaux français sont seuls compétents, sous réserve des dispositions impératives applicables au consommateur.',
    cgu_callouts_title: 'Les 4 points à retenir',
    cgu_callout1_title: 'Double déclaration',
    cgu_callout1_body: 'Expéditeur et voyageur certifient chacun le contenu avant transport.',
    cgu_callout2_title: 'Suspension permanente',
    cgu_callout2_body: 'Toute fausse déclaration ou objet interdit entraîne l\'exclusion définitive.',
    cgu_callout3_title: 'Coopération autorités',
    cgu_callout3_body: 'Jibly conserve les preuves et coopère avec la police et les douanes.',
    cgu_callout4_title: 'Signalement',
    cgu_callout4_body: 'Tout utilisateur peut signaler un comportement suspect à tout moment.',
    cgu_cta_text: 'Une question avant de vous lancer ?',
    cgu_cta_button: 'Consulter notre FAQ Sérénité',
    oa_badge: 'Politique d\'utilisation',
    oa_hero_title: 'Que peut-on transporter sur Jibly ?',
    oa_hero_subtitle: 'Pour la sécurité de tous, Jibly limite les envois à une liste précise de catégories. Tout autre type d\'objet est interdit.',
    oa_allowed_eyebrow: 'Autorisés - Liste exhaustive',
    oa_allowed_heading: 'Les seules catégories transportables',
    oa_allowed1_label: 'Documents',
    oa_allowed1_examples: 'Papiers administratifs, courriers, certificats, contrats',
    oa_allowed2_label: 'Clés',
    oa_allowed2_examples: 'Clés oubliées, doubles, clés professionnelles',
    oa_allowed3_label: 'Objets personnels',
    oa_allowed3_examples: 'Souvenirs, livres, petits cadeaux non précieux',
    oa_allowed4_label: 'Vêtements',
    oa_allowed4_examples: 'Habits, accessoires textiles, chaussures',
    oa_allowed5_label: 'Électronique légère',
    oa_allowed5_examples: 'Chargeurs, câbles, écouteurs, petits accessoires',
    oa_allowed6_label: 'Médicaments en vente libre',
    oa_allowed6_examples: 'Doliprane, vitamines, parapharmacie - voir conditions ci-dessous',
    oa_otc_title: 'Médicaments en vente libre - conditions strictes',
    oa_otc_p1: 'Seuls les médicaments sans ordonnance légalement disponibles dans les deux pays sont acceptés (Doliprane, Efferalgan, vitamines, parapharmacie).',
    oa_otc_p2: 'Quantité maximum : 2 unités par produit, dans leur emballage d\'origine du fabricant — que le voyageur doit pouvoir voir et identifier. L\'expéditeur déclare et assume la responsabilité légale du contenu.',
    oa_otc_p2_emphasis: 'Les médicaments sur ordonnance restent strictement interdits.',
    oa_forbidden_eyebrow: 'Interdits',
    oa_forbidden_heading: 'Exemples d\'objets interdits',
    oa_forbidden_subtitle: 'Liste non exhaustive. Par défaut, tout ce qui n\'est pas dans la liste des catégories autorisées est interdit.',
    oa_forbidden_tag: 'Interdit',
    oa_forbidden1_label: 'Espèces',
    oa_forbidden1_reason: 'Aucun montant, en aucune devise.',
    oa_forbidden2_label: 'Médicaments sur ordonnance',
    oa_forbidden2_reason: 'Une ordonnance est nominative. Transport interdit par la loi.',
    oa_forbidden3_label: 'Drogues et stupéfiants',
    oa_forbidden3_reason: 'Toute substance illicite, sans exception.',
    oa_forbidden4_label: 'Armes',
    oa_forbidden4_reason: 'Toutes catégories, y compris répliques et armes blanches.',
    oa_forbidden5_label: 'Contrefaçons',
    oa_forbidden5_reason: 'Produits portant atteinte à des droits de propriété intellectuelle.',
    oa_forbidden6_label: 'Bijoux et objets de luxe',
    oa_forbidden6_reason: 'Bijoux, montres, sacs de marque, objets > 500 €.',
    oa_forbidden7_label: 'Produits dangereux',
    oa_forbidden7_reason: 'Liquides inflammables, gaz, batteries lithium non protégées.',
    oa_forbidden8_label: 'Produits réglementés',
    oa_forbidden8_reason: 'Alcool, tabac, denrées soumises à restriction douanière.',
    oa_consequences_title: 'Conséquences en cas d\'infraction',
    oa_consequences_p1: 'Tout colis contenant un objet interdit peut entraîner la',
    oa_consequences_strong1: 'suspension',
    oa_consequences_p2: 'du compte concerné, la',
    oa_consequences_strong2: 'conservation des preuves',
    oa_consequences_p3: 'à des fins légales et, si nécessaire, leur',
    oa_consequences_strong3: 'transmission aux autorités',
    oa_consequences_p4: 'compétentes.',
    oa_dd_eyebrow: 'Double déclaration',
    oa_dd_title: 'Une vérification en deux temps',
    oa_dd_subtitle: 'Pour qu\'un envoi soit accepté, l\'expéditeur et le voyageur doivent chacun confirmer le contenu.',
    oa_dd_card1_title: 'L\'expéditeur certifie le contenu',
    oa_dd_card1_quote: '« Je certifie que le contenu décrit est exact et qu\'il ne contient aucun produit interdit. »',
    oa_dd_card2_title: 'Le voyageur vérifie avant d\'accepter',
    oa_dd_card2_quote: '« J\'ai vérifié le contenu avant d\'accepter de le transporter. »',
    oa_dd_card3_title: 'Signalement et droit d\'exclusion',
    oa_dd_card3_body: 'Tout utilisateur peut signaler un colis suspect. Le voyageur peut refuser sans pénalité. Jibly se réserve le droit de suspendre tout compte en cas d\'infraction.',
    oa_cta_title: 'En savoir plus sur la sécurité Jibly',
    oa_cta_subtitle: 'Découvrez comment nous protégeons votre paiement, vérifions les identités et gérons les litiges.',
    oa_cta_button: 'Lire notre politique de confiance',

    // My Space dashboard
    me2_role_sender: 'Expéditeur',
    me2_role_sender_lc: 'l\'expéditeur',
    me2_role_traveler: 'Voyageur',
    me2_role_traveler_lc: 'le voyageur',
    me2_role_someone: 'Quelqu\'un',
    me2_tab_trips: 'Mes voyages',
    me2_tab_sends: 'Mes envois',
    me2_delivery_code_unavailable: 'Code de livraison indisponible. Rechargez la page ou contactez le support.',
    me2_pickup_code_unavailable: 'Code indisponible. Rechargez la page ou contactez le support.',
    me2_receipt_recorded_transfer_pending: 'La réception a été enregistrée mais le transfert au voyageur est en attente. Nous nous en occupons.',
    me2_wallet_label: 'Mon portefeuille',
    me2_wallet_total_received: 'Total des paiements reçus pour les colis acheminés.',
    me2_wallet_empty_hint: 'Vos gains s\'afficheront ici dès que vous accepterez votre première demande.',
    me2_withdraw_earnings: 'Retirer mes gains',
    me2_coming_soon: 'Bientôt disponible',
    me2_withdraw_modal_title: 'Le retrait arrive bientôt',
    me2_withdraw_modal_text: 'Nous mettons en place les virements bancaires sécurisés. En attendant, vos gains sont conservés sur Jibly et nous vous contactons directement pour vous les transmettre.',
    me2_your_balance: 'Votre solde',
    me2_withdraw_question: 'Une question ? Écrivez-nous à',
    me2_got_it: 'Compris',
    me2_my_reservations: 'Mes réservations',
    me2_my_reservations_subtitle: 'Trajets que vous avez réservés directement avec un voyageur.',
    me2_delivered_confirmed: 'livré et confirmé',
    me2_delivered_to_confirm: 'livré · à confirmer',
    me2_view_proof: 'Voir la preuve',
    me2_i_received: 'J\'ai bien reçu',
    me2_rate: 'Noter',
    me2_you_rated: 'Vous avez noté',
    me2_x_rated_you: '{name} vous a noté',
    me2_x_accepted: '{name} a accepté !',
    me2_arrange_transport_details: 'Vous pouvez maintenant convenir des détails du transport.',
    me2_delivery_proof: 'Preuve de livraison',
    me2_handed_to: 'Remis à :',
    me2_note_label: 'Note :',
    me2_early_reason_label: 'Raison de livraison anticipée :',
    sj_accepted: 'Livraison acceptée',
    sj_pickup: 'Colis transmis',
    buy_toggle_title: "Achète-le pour moi",
    buy_toggle_desc: "Le voyageur / la voyageuse achète l’objet sur place. Vous bloquez un budget maximum : il / elle est remboursé·e du prix du ticket à la livraison, et le reste vous revient.",
    buy_budget_label: "Budget maximum pour l’objet (jusqu’à {max} €)",
    buy_link_label: "Lien ou magasin (optionnel)",
    buy_link_placeholder: "https://… ou nom du magasin",
    buy_item_budget: "Budget de l’objet (bloqué)",
    buy_processing_fee: "Frais de paiement sur le budget",
    buy_unused_refunded: "Ce qui n’est pas dépensé vous est remboursé à la livraison.",
    buy_badge: "À acheter · budget max {amount}",
    buy_report_title: "Déclarer l’achat",
    buy_report_desc: "Achetez l’objet (budget max {amount}), puis déclarez le prix payé avec une photo du ticket. Vous êtes remboursé·e à la livraison.",
    buy_report_price: "Prix payé, en euros",
    buy_report_receipt: "Photo du ticket de caisse",
    buy_report_submit: "Envoyer",
    buy_waiting_sender: "{name} achète l’objet. Votre code de livraison arrive dès que l’achat est déclaré.",
    buy_bought: "Acheté {amount}",
    buy_view_receipt: "Voir le ticket",
    buy_reimbursed_note: "Prix de l’objet remboursé à la livraison : {amount}",
    buy_err_over_budget: "Le prix dépasse le budget fixé par l’expéditeur. Contactez-le / la avant d’acheter.",
    buy_err_generic: "L’achat n’a pas pu être enregistré. Vérifiez le prix et la photo, puis réessayez.",
    sj_purchase: "Objet acheté",
    sj_purchase_done_sender: "Ticket de caisse disponible",
    sj_purchase_done_traveler: "Achat déclaré",
    sj_voyage: 'Voyage',
    sj_delivered: 'Colis remis',
    sj_now: 'à faire',
    sj_voyage_now_sender: '{name} transportera votre colis le {date}',
    sj_voyage_now_traveler: 'Vous transporterez le colis de {name} le {date}',
    sj_accepted_sub_sender: '{name} a accepté votre demande.',
    sj_accepted_sub_traveler: 'Vous transportez pour {name}.',
    sj_pickup_done_sender: 'Colis remis au voyageur.',
    sj_pickup_done_traveler: 'Vous avez récupéré le colis.',
    sj_pickup_rem_sender_code: 'Saisissez le code à 4 chiffres que le voyageur vous montre.',
    sj_pickup_rem_sender_thirdparty: 'Un tiers réceptionne à l\'arrivée ? Prévenez-le et envoyez-lui le code.',
    sj_pickup_rem_traveler: 'Montrez votre code à 4 chiffres à l\'expéditeur pour valider la remise.',
    sj_voyage_sub: 'Départ le {date}',
    sj_delivered_done: 'Colis livré et confirmé.',
    sj_delivered_hint_sender: 'Le destinataire communique le code au voyageur pour confirmer.',
    sj_delivered_hint_traveler: 'Saisissez le code que le destinataire vous donne.',
    me2_uploaded_on: 'Téléversée le {date}',
    me2_auto_close_on: "Rien à faire si le colis est arrivé : cette livraison se clôture toute seule le {date}. Si quelque chose ne va pas, signalez un problème avant.",
    me2_how_to_contact: 'Comment le contacter',
    me2_message: 'Message',
    me2_delivered_by: 'Livré par {name}',
    me2_carried_by: 'Voyageur : {name}',
    me2_call: 'Appeler',
    me2_whatsapp_not_provided: 'WhatsApp non renseigné',
    me2_handoff_code_title: 'Remise du colis',
    me2_handoff_code_desc: 'Quand vous donnez le colis à {name}, il / elle vous montre un code à 4 chiffres. Saisissez-le : c’est ce qui confirme la remise et vous permet de suivre votre colis jusqu’à la livraison.',
    me2_view_code: 'Saisir le code',
    me2_package_handed_to: 'Colis remis à {name}',
    me2_report_problem: 'Signaler un problème',
    me2_status_new: 'nouveau',
    me2_status_pending: 'en attente',
    me2_status_declined: 'refusée',
    me2_status_expired: 'expirée',
    me2_decline: 'Refuser',
    me2_pay: 'Payer {amount}',
    err_session_expired: 'Votre session a expiré. Reconnectez-vous, puis réessayez.',
    err_identity_required_short: 'Vérifiez votre identité pour continuer.',
    err_trip_unavailable: 'Ce trajet n’est plus disponible.',
    err_booking_changed: 'Cette réservation a changé entre-temps. Rechargez la page pour voir où elle en est.',
    err_payment_setup: 'Le paiement n’a pas pu être préparé. Réessayez dans un instant ; si cela continue, écrivez-nous à contact@jibly.io.',
    err_payment_failed: 'Le paiement n’a pas abouti. Aucun montant n’a été débité. Réessayez ou utilisez une autre carte.',
    err_network: 'La connexion a été interrompue. Vérifiez votre réseau, puis réessayez.',
    err_too_many_attempts: 'Trop de tentatives d’affilée. Patientez quelques minutes, puis réessayez.',
    err_invalid_credentials: 'Email ou mot de passe incorrect.',
    err_email_not_confirmed: 'Confirmez d’abord votre adresse email : le lien est dans votre boîte de réception.',
    err_weak_password: 'Ce mot de passe est trop facile à deviner. Choisissez-en un d’au moins 8 caractères.',
    err_same_password: 'Choisissez un mot de passe différent de l’ancien.',
    err_invalid_email: 'Cette adresse email ne semble pas valide.',
    err_account_exists: 'Un compte existe déjà avec cet email. Connectez-vous ou réinitialisez votre mot de passe.',
    err_reset_link_expired: 'Ce lien de réinitialisation a expiré. Demandez-en un nouveau.',
    account_delete_active_obligation: 'Vous avez un envoi ou un trajet en cours. Terminez-le ou annulez-le avant de supprimer votre compte.',
    neg_propose_other_price: 'Proposer un autre prix',
    neg_your_price_label: 'Votre prix (total, frais Jibly inclus)',
    neg_min_hint: 'Minimum {min} · le voyageur recevra {net}',
    neg_err_below_minimum: 'Le prix minimum est {min}.',
    neg_err_not_lower: 'Proposez un prix inférieur à {price}.',
    neg_err_not_higher: 'Proposez un prix supérieur à {price}.',
    neg_err_above_original: 'Vous ne pouvez pas demander plus que {price}.',
    neg_err_generic: 'Impossible d’envoyer la proposition. Réessayez.',
    neg_err_payment_expired: 'L’autorisation de paiement de l’expéditeur a expiré. Refusez la proposition : il / elle pourra réserver à nouveau.',
    neg_listed_price: 'Prix annoncé',
    neg_keep_listed: 'Garder le prix annoncé',
    neg_offer_note: 'Votre carte est autorisée à ce prix, rien n’est débité. Le voyageur peut accepter, refuser ou vous faire une contre-proposition. S’il / elle refuse ou contre-propose, l’autorisation est annulée.',
    neg_offer_sent_title: 'Proposition envoyée',
    neg_offer_sent_desc: '{name} a reçu votre proposition à {amount}. Rien n’est débité tant qu’elle n’est pas acceptée.',
    neg_sender_proposes: '{name} propose un autre prix',
    neg_you_would_receive: 'Vous recevriez',
    neg_sender_pays: 'L’expéditeur paie {amount} frais Jibly inclus',
    neg_instead_of: 'au lieu de {amount}',
    neg_accept_price: 'Accepter ce prix',
    neg_refuse: 'Refuser',
    neg_counter: 'Contre-proposer',
    neg_counter_title: 'Votre contre-proposition',
    neg_counter_traveler_label: 'Vous souhaitez recevoir',
    neg_counter_traveler_hint: 'Entre {min} et {max} pour vous · l’expéditeur paiera {total}',
    neg_counter_sender_hint: 'Entre {min} et {max}, frais Jibly inclus',
    neg_counter_once: 'Une seule contre-proposition possible : ensuite, l’autre partie accepte ou refuse.',
    neg_send_counter: 'Envoyer la contre-proposition',
    neg_waiting_traveler: 'En attente de la réponse du voyageur',
    neg_waiting_sender: 'En attente de la réponse de l’expéditeur',
    neg_traveler_counters: '{name} propose {amount}',
    neg_your_offer_was: 'Votre proposition : {amount}',
    neg_last_word: 'Dernière proposition : accepter ou refuser.',
    neg_authorise: 'Autoriser {amount}',
    neg_sender_counter_note: 'Votre carte sera autorisée à ce prix, rien n’est débité. Le voyageur peut accepter, refuser ou faire une dernière contre-proposition.',
    neg_pill_price_proposed: 'Prix proposé',
    neg_pill_counter: 'Contre-proposition',
    me2_cancel_failed: 'Échec de l\'annulation. Réessayez.',
    me2_cancel_already_done: 'Ce trajet a déjà été annulé.',
    me2_from_price: '{amount}€',
    me2_cancel_trip: 'Annuler ce trajet',
    me2_cancel_trip_q: 'Annuler ce trajet ?',
    me2_checking_bookings: 'Vérification des colis…',
    me2_cancel_trip_final: 'Cette action est définitive. Le trajet ne sera plus visible par les expéditeurs.',
    me2_cancel_trip_planned: 'Prévu le {date}',
    me2_cancel_trip_confirm: 'Oui, supprimer ce voyage',
    me2_cancel_one_counting: '1 personne compte sur ce trajet',
    me2_cancel_n_counting: '{n} personnes comptent sur ce trajet',
    me2_cancel_consequences:
      'En annulant, leur colis n’est plus transporté. Nous les prévenons tout de suite, nous les remboursons intégralement et nous leur proposons d’autres voyageurs sur le même trajet.',
    me2_cancel_why: 'Pourquoi annulez-vous ?',
    me2_cancel_why_required: 'Pourquoi annulez-vous ? (obligatoire)',
    me2_cancel_reason_flight: 'Mon vol a été annulé ou décalé',
    me2_cancel_reason_plans: 'Je ne fais plus ce voyage',
    me2_cancel_reason_space: 'Je voyage, mais je ne peux plus rien transporter',
    me2_cancel_reason_safety: 'Je ne suis pas à l’aise avec ce transport',
    me2_cancel_reason_other: 'Autre raison',
    me2_cancel_note_optional_ph: 'Un mot pour l’expéditeur (facultatif)',
    me2_cancel_note_required_ph: 'Dites-en un mot — obligatoire pour « autre raison »',
    me2_cancel_note_shared: 'Ce message est transmis tel quel aux expéditeurs concernés.',
    me2_cancelled_title: '{name} ne peut plus transporter votre colis',
    me2_cancelled_declined: 'Demande déclinée par {name}',
    me2_cancelled_expired: 'Offre expirée : le vol de {name} est parti avant une réponse.',
    me2_cancelled_reason_flight_cancelled:
      'Son vol a été annulé ou décalé par la compagnie.',
    me2_cancelled_reason_plans_changed: 'Cette personne ne fait plus ce voyage.',
    me2_cancelled_reason_no_space:
      'Elle voyage toujours, mais ne peut plus rien transporter.',
    me2_cancelled_reason_safety_concern:
      'Elle n’était pas à l’aise avec ce transport.',
    me2_cancelled_reason_other: 'Le voyage n’a finalement pas eu lieu.',
    me2_cancelled_refunded:
      '{amount} vous sont remboursés sur la carte utilisée — comptez 5 à 10 jours selon votre banque.',
    me2_cancelled_never_charged:
      'Vous n’avez pas été débité. L’empreinte sur votre carte a été libérée.',
    me2_cancelled_refund_pending:
      'Votre remboursement de {amount} est en cours de traitement manuel. Nous vous confirmons dès que c’est fait.',
    me2_cancelled_no_payment: 'Aucun paiement n’avait été effectué pour ce colis.',
    me2_cancelled_alternatives: 'D’autres voyageurs sur ce trajet',
    me2_cancelled_alt_loading: 'Recherche d’autres voyageurs…',
    me2_cancelled_alt_none:
      'Personne d’autre n’est inscrit sur ce trajet pour l’instant. De nouveaux voyages sont publiés chaque jour.',
    me2_cancelled_find_another: 'Trouver un autre voyageur',
    me2_keep_trip: 'Garder le trajet',
    me2_cancelling: 'Annulation…',
    me2_confirm_cancel: 'Confirmer l\'annulation',
    me2_my_proposals_sent: 'Mes propositions envoyées',
    me2_my_proposals_sent_subtitle: 'Demandes publiques sur lesquelles vous avez offert votre aide.',
    me2_requests_received: 'Demandes reçues',
    me2_requests_received_subtitle: 'Des expéditeurs aimeraient confier un objet à un de vos trajets.',
    me2_no_pending_requests: 'Aucune demande en attente pour le moment.',
    me2_to_deliver: 'À livrer',
    me2_history: 'Historique',
    me2_status_cashed_in: 'encaissé',
    me2_status_delivered: 'livré',
    me2_status_accepted: 'acceptée',
    me2_accept: 'Accepter',
    me2_view_request: 'Voir la demande',
    me2_accept_check_title: 'Détails de la demande',
    me2_category_unlisted:
      'À noter : vous n’aviez pas coché cette catégorie pour ce voyage. Vous pouvez tout de même accepter.',
    me2_accept_check_label: 'Je confirme avoir lu la description de l’objet, je pourrai l’inspecter avant de partir, et je sais que je peux refuser sans pénalité si l’objet ne correspond pas, s’il est dans un contenant que je ne peux pas ouvrir, ou s’il me met mal à l’aise.',
    me2_accept_doubt: 'Votre sécurité passe avant tout. Si vous avez le moindre doute, vous pouvez refuser ou annuler la mission à tout moment avant de récupérer l\'objet.',
    me2_accept_confirm: 'Accepter la demande',
    me2_accept_cancel: 'Annuler',
    me2_early_deliver_title: 'Livraison en avance ?',
    me2_early_deliver_text: 'Votre vol n\'est prévu que le {date} : êtes-vous sûr(e) d\'avoir déjà remis le colis ?',
    me2_early_deliver_reason_label: 'Raison de la livraison anticipée',
    me2_early_deliver_reason_placeholder: 'Ex : je voyage plus tôt que prévu',
    me2_early_deliver_ack: 'Oui, je confirme avoir remis le colis au destinataire.',
    me2_early_deliver_told_sender: 'J\'ai prévenu l\'expéditeur / l\'expéditrice de cette livraison anticipée.',
    me2_early_deliver_confirm: 'Continuer',
    me2_open_conversation: 'Ouvrir la conversation',
    me2_messages: 'Messages',
    me2_i_delivered: 'J\'ai livré',
    me2_phone_hint: 'Partagé uniquement avec la personne avec qui vous échangez un colis, une fois la réservation confirmée.',
    me2_city: 'Ville',
    me2_country: 'Pays',
    me2_saved: 'Sauvegardé',
    me2_verify_identity_title: 'Vérifier votre identité',
    me2_mandatory: 'Obligatoire',
    me2_verify_identity_desc: 'pour publier un trajet ou réserver un colis. Vérification gratuite et chiffrée par Stripe.',
    me2_id_verified_label: 'Pièce d\'identité vérifiée',
    me2_identity_verified: 'Identité vérifiée',
    me2_verify_start_failed: 'Échec du démarrage',
    me2_error_retry: 'Erreur - réessayez.',
    payout_setup_cta: 'Configurer mes paiements',
    payout_setup_title: 'Recevoir vos paiements',
    payout_setup_sub: 'Ajoutez vos coordonnées bancaires pour être payé après chaque livraison.',
    payout_start_failed: 'Impossible de démarrer la configuration',
    payout_identity_first: 'Vérifiez d\'abord votre identité.',
    payout_checking: 'Vérification en cours...',
    payout_ready_title: 'Paiements activés',
    payout_ready_sub: 'Vous serez payé après chaque livraison confirmée.',
    me2_tab_payouts: 'Paiements',
    payout_country_label: 'Pays de votre compte bancaire',
    payout_country_placeholder: 'Choisissez un pays',
    payout_country_hint: 'Le paiement arrive sur un compte bancaire en Europe, au Royaume-Uni ou en Suisse. Beaucoup de voyageurs sur ces lignes en ont un, même s’ils vivent ailleurs. Ce choix est définitif.',
    payout_manage_cta: 'Gérer mes coordonnées bancaires',
    payout_bank_label: 'Vos paiements arrivent sur ce compte :',
    payout_manage_failed: 'Impossible d\'ouvrir votre espace paiements',
    payout_reminder_countries: 'Le versement se fait sur un compte bancaire en Europe, au Royaume-Uni ou en Suisse. Si le vôtre est ailleurs, mieux vaut le savoir avant de transporter.',
    payout_countries_traveller: 'Pour recevoir votre compensation en tant que voyageur, il vous suffit actuellement de disposer d’un compte bancaire européen. Nous étendons très bientôt les paiements à de nouveaux pays.',
    payout_countries_sender: 'Pour envoyer un colis, vous pouvez d’ores et déjà payer depuis n’importe quel pays, avec n’importe quelle carte, en toute sécurité.',
    payout_countries_more: 'En savoir plus',
    payout_countries_less: 'Réduire',
    payout_countries_detail: 'Les pays vers lesquels nous pouvons virer votre compensation aujourd’hui :',
    payout_reminder_body: 'Vos paiements ne sont pas encore configurés. Votre trajet est publié quand même, et si vous transportez un colis votre argent sera mis de côté. Il vous sera versé dès que vous aurez ajouté vos coordonnées bancaires.',
    payout_reminder_link: 'Configurer maintenant',
    me2_verify_my_identity: 'Vérifier mon identité',
    me2_update_failed: 'Échec de la mise à jour. Contactez le support.',
    me2_confirm_and_pay: 'Confirmer et payer',
    me2_with_traveler: 'Avec {name}',
    me2_back: 'Retour',
    me2_my_packages: 'Mes colis',
    me2_publish_request: 'Publier une demande',
    me2_no_sends: 'Aucun envoi pour le moment. Publiez votre première demande.',
    me2_bucket_todo: 'À traiter',
    me2_bucket_in_progress: 'En cours',
    me2_bucket_searching: 'En recherche',
    me2_bucket_delivered: 'Livrés',
    me2_bucket_cancelled: 'Annulés',
    me2_select_send: 'Sélectionnez un envoi pour voir ses détails.',
    me2_sub_proposes: '{name} propose',
    me2_sub_delivered_by: 'Livré par {name}',
    me2_sub_to_confirm: 'à confirmer',
    me2_sub_in_transit: 'en transit',
    me2_sub_waiting_for: 'En attente de {name}',
    me2_sub_cancelled: 'Annulé',
    me2_before_date: 'Avant le {date}',
    me2_withdraw_q: 'Supprimer ce colis ?',
    me2_withdraw_why: 'Pourquoi le retirez-vous ?',
    me2_withdraw_reason_other_way: 'Je l’ai envoyé autrement',
    me2_withdraw_reason_not_needed: 'Je n’en ai plus besoin',
    me2_withdraw_reason_plans: 'Mes plans ont changé (dates, destination)',
    me2_withdraw_reason_nobody: 'Personne ne s’est proposé',
    me2_withdraw_reason_other: 'Autre raison',
    me2_withdraw_note_optional_ph: 'Un mot de plus (facultatif)',
    me2_withdraw_note_required_ph: 'Dites-en un mot — obligatoire pour « autre raison »',
    me2_withdraw_keep: 'Garder le colis',
    me2_withdraw_confirm: 'Oui, supprimer',
    me2_withdraw_failed: 'La suppression a échoué. Réessayez.',
    me2_withdraw_blocked: 'Un voyageur s’est proposé pour ce colis. Déclinez d’abord sa proposition — il / elle attend votre réponse, et sera prévenu·e. Vous pourrez supprimer le colis ensuite.',
    me2_description: 'Description',
    me2_searching_traveler_title: 'Vous êtes en recherche de voyageur.',
    me2_searching_traveler_text: 'Nous vous notifierons dès qu\'une personne accepte votre colis.',
    me2_my_trips: 'Mes voyages',
    me2_publish_trip: 'Publier un trajet',
    me2_no_trips: 'Aucun voyage planifié. Publiez votre prochain vol pour proposer vos services.',
    me2_past_trips: 'Anciens voyages',
    me2_cancelled_trips: 'Trajets annulés',
    me2_select_trip: 'Sélectionnez un voyage pour voir ses détails.',
    me2_packages_unit: 'colis',
    me2_flight: 'Vol {number}',
    me2_departure: 'Départ',
    me2_packages_unit_caps: 'Colis',
    me2_earnings_on_flight: 'de gains sur ce vol',
    me2_no_packages_on_flight: 'Aucun colis sur ce vol pour l\'instant.',
    me2_earnings_none_yet: 'Aucun colis confirmé pour l\'instant',
    me2_find_packages_on_route: 'Trouver des colis sur mon trajet',
    me2_pill_new_request: 'Nouvelle demande',
    me2_pill_delivery_confirmed: 'Livraison confirmée',
    me2_pill_delivered_give_code: 'Livré · demandez le code',
    me2_pill_picked_up_to_deliver: 'Récupéré · à livrer',
    me2_pill_payment_held_to_pickup: 'Paiement réservé · à récupérer',
    me2_pill_to_deliver: 'À livrer',
    me2_i_picked_up: 'Afficher mon code',
    me2_traveler_handoff_desc: 'Quand {name} vous remet le colis, vérifiez-le puis montrez-lui votre code à 4 chiffres : c’est ce qui confirme la remise et lui permet de suivre son colis jusqu’à la livraison.',
    me2_view_delivery_code: 'Voir le code de livraison',
    me2_delivery_code_desc: 'À l’arrivée, donnez ce code à {name} (ou transmettez-le au proche qui réceptionne) : c’est ce qui confirme la livraison.',
    me2_confirm_delivery: 'Confirmer la livraison',
    me2_history_empty: 'Votre historique est vide. Acceptez votre première mission pour commencer.',
    me2_history_missions: 'Missions livrées ou refusées',
    me2_history_sends: 'Envois terminés',
    me2_history_proposals: 'Propositions terminées',
    me2_history_cancelled_trips: 'Trajets annulés',
    me2_cancelled_label: 'Annulé',

    // Pickup / proof modals
    pickup_close: 'Fermer',
    pickup_show_title_delivery: 'Livraison du colis',
    pickup_show_title_pickup: 'Remise du colis',
    pickup_show_body_delivery: 'Communiquez ce code au voyageur au moment de la remise : il / elle le saisit pour enregistrer la livraison. Ne le donnez qu’une fois le colis en main. Si un proche réceptionne à votre place, transmettez-le lui.',
    pickup_show_body_pickup: 'Communiquez ce code à {name} au moment où il / elle vous remet le colis. Il / elle le saisira dans son application pour confirmer la remise.',
    pickup_show_code_label_delivery: 'Code de livraison',
    pickup_show_code_label_pickup: 'Code de remise',
    pickup_show_copied: 'Code copié',
    pickup_show_copy: 'Copier le code',
    pickup_show_warning_delivery: '🔒 Ne communiquez ce code qu\'à la personne qui réceptionne le colis, au moment de la livraison.',
    pickup_show_warning_pickup: '🔒 Ne partagez ce code qu\'au moment de la remise en main propre.',
    inspect_title: 'Avant de montrer le code',
    inspect_confirm: 'Je confirme',
    inspect_refuse_hint: 'Un doute ? Ne montrez pas le code et refusez le colis — vous n’êtes jamais obligé de transporter quoi que ce soit.',
    inspect_record_failed: 'Impossible d’enregistrer votre confirmation. Réessayez — le code s’affichera ensuite.',
    me2_certify_to_pay: 'Cochez la déclaration ci-dessus pour continuer vers le paiement.',
    pickup_enter_title_delivery: 'Confirmer la livraison',
    pickup_enter_title_pickup: 'Confirmer la remise',
    pickup_enter_err_too_many: 'Trop de tentatives. Réessayez dans quelques minutes.',
    pickup_enter_err_invalid_delivery: 'Code incorrect. Vérifiez avec le voyageur.',
    pickup_enter_err_invalid_pickup: 'Code incorrect. Vérifiez avec l\'expéditeur.',
    pickup_enter_err_already_delivery: 'La réception a déjà été confirmée.',
    pickup_enter_err_already_pickup: 'La remise a déjà été confirmée.',
    pickup_enter_err_not_traveler: 'Vous n\'êtes pas autorisé à confirmer cette remise.',
    pickup_enter_err_not_sender: 'Vous n\'êtes pas autorisé à confirmer cette remise.',
    pickup_enter_err_no_proof: 'Aucune preuve de livraison n\'a encore été déposée.',
    pickup_enter_err_generic: 'Une erreur est survenue. Réessayez.',
    pickup_enter_err_unexpected: 'Erreur inattendue',
    pickup_enter_body_delivery: 'Demandez son code à {name} (ou à la personne qui réceptionne), puis saisissez-le ci-dessous pour confirmer la livraison.',
    pickup_enter_body_pickup: 'Demandez à {name} le code affiché dans son application, puis saisissez-le ci-dessous pour confirmer la remise.',
    pickup_enter_verifying: 'Vérification…',
    pickup_enter_auto_validate: 'Le code se valide automatiquement',
    pickup_enter_footer_delivery: 'En confirmant la livraison, le paiement vous est libéré. Cette action est définitive.',
    pickup_enter_footer_pickup: 'En confirmant, vous attestez avoir remis ce colis en main propre au voyageur.',
    pickup_enter_footer_pickup_article: '(art. 314-1 du Code pénal)',
    pickup_proof_err_photo_too_large: 'Cette photo est trop lourde à envoyer. Réessayez avec une image plus légère.',
    pickup_proof_err_no_photo: 'Ajoutez une photo de la remise',
    pickup_proof_err_no_name: 'Indiquez le nom de la personne qui a reçu le colis',
    pickup_proof_err_upload_failed: 'Échec du téléversement',
    pickup_proof_err_generic: 'Une erreur est survenue',
    pickup_proof_eyebrow: 'Preuve de livraison',
    pickup_proof_title: 'J\'ai livré le colis',
    pickup_proof_intro: 'Une photo + le nom de la personne suffisent. C\'est votre garantie en cas de problème.',
    pickup_proof_photo_label: 'Photo de la remise',
    pickup_proof_preview_alt: 'Aperçu',
    pickup_proof_remove_photo: 'Supprimer la photo',
    pickup_proof_photo_cta: 'Prendre / choisir une photo',
    pickup_proof_receiver_label: 'Nom de la personne qui a reçu',
    pickup_proof_receiver_placeholder: 'Ex: Mohammed (le père)',
    pickup_proof_receiver_hint: 'Ce nom sera comparé avec celui fourni par l\'expéditeur.',
    pickup_proof_note_label: 'Note (optionnel)',
    pickup_proof_note_placeholder: 'Ex: Remis à l\'aéroport de Casablanca',
    pickup_proof_cancel: 'Annuler',
    pickup_proof_submitting: 'Téléversement…',
    pickup_proof_submit: 'Confirmer la livraison',

    // Review / dispute / respond modals
    rev_close: 'Fermer',
    rev_cancel: 'Annuler',
    rev_sending: 'Envoi…',
    rev_review_eyebrow: 'Votre avis',
    rev_review_title: 'Noter {name}',
    rev_review_subtitle_traveler: 'Comment s\'est passée la livraison ?',
    rev_review_subtitle_sender: 'Comment s\'est passé l\'envoi ?',
    rev_review_placeholder_traveler: 'Sympa, ponctuel·le, soigneux·se… (optionnel)',
    rev_review_placeholder_sender: 'Clair·e, fiable, sympathique… (optionnel)',
    rev_rating_1: 'Très décevant',
    rev_rating_2: 'Pas top',
    rev_rating_3: 'Correct',
    rev_rating_4: 'Très bien',
    rev_rating_5: 'Parfait',
    rev_select_rating: 'Sélectionnez une note',
    rev_stars_singular: '{count} étoile',
    rev_stars_plural: '{count} étoiles',
    rev_comment_label: 'Votre commentaire (optionnel)',
    rev_submit_review: 'Envoyer ma note',
    rev_err_already_reviewed: 'Vous avez déjà noté cet envoi.',
    rev_err_cannot_review_yet: 'Vous ne pouvez pas encore noter cet envoi.',
    rev_err_save_failed: 'Échec de l\'enregistrement. Réessayez.',
    rev_dispute_title: 'Signaler un problème',
    rev_dispute_intro_before: 'Cette action signale un problème concernant',
    rev_dispute_intro_after: '. Notre équipe pourra examiner votre signalement et intervenir lorsque nécessaire.',
    rev_dispute_cat_not_delivered: 'Colis non livré',
    rev_dispute_cat_not_delivered_desc: 'Le voyageur n\'a pas livré mon colis',
    rev_dispute_cat_damaged: 'Colis abîmé',
    rev_dispute_cat_damaged_desc: 'Le colis est arrivé endommagé',
    rev_dispute_cat_wrong_item: 'Mauvais objet',
    rev_dispute_cat_wrong_item_desc: 'L\'objet livré n\'est pas le mien',
    rev_dispute_cat_late: 'Très en retard',
    rev_dispute_cat_late_desc: 'La livraison est largement hors délai',
    rev_dispute_cat_other: 'Autre problème',
    rev_dispute_cat_other_desc: 'Je veux décrire un autre problème',
    rev_dispute_cat_mismatch: 'Le colis ne correspond pas',
    rev_dispute_cat_mismatch_desc: 'L\'objet ne correspond pas à la description',
    rev_dispute_cat_no_confirm: 'Le destinataire refuse de confirmer',
    rev_dispute_cat_no_confirm_desc: 'J\'ai livré mais la réception n\'est pas confirmée',
    rev_dispute_cat_no_show: 'Personne n\'est venu',
    rev_dispute_cat_no_show_desc: 'L\'autre partie ne s\'est pas présentée au rendez-vous',
    rev_dispute_cat_refused: 'Colis refusé à la remise',
    rev_dispute_cat_refused_desc: 'Le voyageur n\'a pas accepté de le transporter',
    rev_dispute_cat_disruption: 'Voyage perturbé',
    rev_dispute_cat_disruption_desc: 'Vol annulé, retard ou problème de douane',
    me2_bcancel_link: 'Annuler cette réservation',
    me2_bcancel_title: 'Annuler cette réservation',
    me2_bcancel_intro:
      'Le voyageur a accepté de transporter ce colis et s\'est organisé en conséquence. Dites-lui pourquoi vous arrêtez — il / elle le verra.',
    me2_bcancel_reason_not_needed: 'Je n\'ai plus besoin de l\'envoyer',
    me2_bcancel_reason_another_way: 'Je l\'ai envoyé autrement',
    me2_bcancel_reason_handover: 'Je ne peux pas être là pour la remise',
    me2_bcancel_reason_unresponsive: 'Le voyageur ne répond plus',
    me2_bcancel_reason_not_agreed: 'On n\'a jamais réussi à convenir d\'un rendez-vous',
    me2_bcancel_reason_other: 'Autre raison',
    me2_bcancel_note_label: 'Précisez (obligatoire pour « Autre raison »)',
    me2_bcancel_note_ph: 'Ce que le voyageur doit savoir…',
    me2_bcancel_money_captured:
      'Votre paiement a déjà été encaissé et n\'est pas remboursé automatiquement. Nous examinons chaque annulation : ce qui vous est rendu dépend du moment et de ce que le voyageur avait déjà engagé. Vous serez recontacté.',
    me2_bcancel_money_hold:
      'Rien n\'a encore été débité : l\'empreinte bancaire est libérée immédiatement.',
    me2_bcancel_listing_down:
      'Votre annonce sera retirée en même temps. Republiez-la quand vous voudrez.',
    me2_bcancel_submit: 'Annuler la réservation',
    me2_bcancel_keep: 'Garder la réservation',
    me2_bcancel_err_reason: 'Choisissez une raison',
    me2_bcancel_err_note: 'Précisez votre raison',
    me2_bcancel_err_handed:
      'Le colis est déjà entre les mains du voyageur — ce n\'est plus une annulation. Signalez un problème à la place.',
    me2_bcancel_err_failed: 'Impossible d\'annuler. Réessayez.',
    send_size_label: 'Taille du colis',
    send_size_hint: 'Les voyageurs choisissent la même échelle — 1,5 kg maximum sur Jibly.',
    send_value_label: 'Valeur déclarée',
    send_value_hint: 'À titre indicatif uniquement.',
    send_value_ph: 'ex. 80',
    send_err_size: 'Choisissez une taille',
    send_err_value: 'Indiquez une valeur entre 1 et 500 €',
    rev_dispute_desc_label: 'Description détaillée',
    rev_dispute_desc_placeholder: 'Décrivez ce qu\'il s\'est passé, les dates, les échanges, et tout ce qui peut nous aider à trancher…',
    rev_dispute_submit: 'Envoyer le signalement',
    rev_dispute_abuse_warning: 'Les signalements abusifs peuvent entraîner la suspension de votre propre compte.',
    rev_dispute_err_no_category: 'Sélectionnez une catégorie',
    rev_dispute_err_short_desc: 'Décrivez le problème en quelques mots (10 caractères minimum)',
    rev_dispute_err_submit_failed: 'Impossible d\'envoyer le signalement',
    rev_respond_sender_fallback: 'L\'expéditeur',
    rev_respond_err_failed: 'Échec de la proposition. Réessayez.',
    rev_respond_eyebrow: 'Proposer mon aide',
    rev_respond_sender_role: 'Expéditeur',
    rev_respond_category: 'Catégorie',
    rev_respond_before_date: 'Avant le',
    rev_respond_which_flight: 'Sur quel vol allez-vous le transporter ?',
    rev_respond_loading_flights: 'Chargement de vos vols…',
    rev_respond_new_flight: 'Nouveau vol',
    rev_respond_flight_date: 'Date du vol',
    rev_respond_flight_saved_note: 'Votre vol sera enregistré et visible dans "Mes transports".',
    date_pick: "Choisir une date",
    date_prev_month: "Mois précédent",
    date_next_month: "Mois suivant",
    rev_respond_publish_label: "Publier aussi ce voyage pour d'autres expéditeurs",
    rev_respond_publish_hint: "Il sera visible par tous, au prix que vous fixez.",
    rev_respond_publish_price: "Votre prix par colis",
    rev_respond_publish_price_min: "Minimum {min} €",
    rev_respond_if_accepted: 'Si l\'expéditeur accepte',
    rev_respond_you_receive: 'Vous recevrez',
    rev_respond_jibly_protection: 'Frais de service Jibly',
    rev_respond_message_label: 'Message à l\'expéditeur (optionnel)',
    rev_respond_message_placeholder: 'Ex: Je peux passer chercher l\'item à votre adresse.',
    rev_respond_reassurance: 'Aucune carte n\'est demandée à ce stade. S\'il / elle accepte, vous serez notifié·e.',
    rev_respond_submit: 'Envoyer ma proposition',

    // Secondary pages
    sec_back_to_space: 'Retour à mon espace',
    sec_login: 'Se connecter',
    sec_loading: 'Chargement…',
    sec_load_more: 'Charger plus',
    sec_load_error: 'Erreur de chargement',
    sec_user_fallback: 'Utilisateur',
    sec_notif_title: 'Notifications',
    sec_notif_subtitle: 'Toute l\'activité sur vos colis et vos voyages.',
    sec_notif_mark_all_read: 'Tout marquer lu',
    sec_notif_empty_title: 'Aucune notification',
    sec_notif_empty_body: 'Quand quelqu\'un acceptera votre colis ou proposera un trajet, vous serez prévenu ici.',
    sec_msg_title: 'Messages',
    sec_msg_subtitle: 'Vos conversations avec voyageurs et expéditeurs.',
    sec_msg_login_prompt: 'Connectez-vous pour voir vos messages.',
    sec_msg_empty_title: 'Aucun message',
    sec_msg_empty_body: 'Vos conversations apparaîtront ici dès qu\'un voyage est confirmé.',
    sec_msg_you_prefix: 'Vous : {body}',
    sec_msg_no_message: 'Pas encore de message',
    sec_hist_title: 'Historique',
    sec_hist_subtitle: 'Vos missions et envois terminés ou annulés.',
    sec_hist_login_prompt: 'Connectez-vous pour voir votre historique.',
    sec_hist_tab_transports: 'Transports',
    sec_hist_tab_envois: 'Envois',
    sec_hist_empty_title: 'Rien dans l\'historique',
    sec_hist_empty_transports: 'Vos missions terminées apparaîtront ici.',
    sec_hist_empty_envois: 'Vos envois terminés apparaîtront ici.',
    sec_hist_status_cancelled_trip: '✕ annulé',
    sec_hist_status_declined: '✕ refusée',
    sec_hist_status_delivered: '📸 livré',
    sec_hist_status_confirmed: '✓ confirmé',
    sec_hist_view_proof: 'Voir la preuve',
    sec_wallet_title: 'Mon portefeuille',
    sec_wallet_subtitle: 'Vos gains de voyageur, en un coup d\'œil.',
    sec_wallet_available: 'Disponible',
    sec_wallet_balance_label: 'Solde disponible',
    sec_wallet_tx_count_singular: '{count} transaction encaissée',
    sec_wallet_tx_count_plural: '{count} transactions encaissées',
    sec_wallet_withdraw: 'Retirer mes gains',
    sec_wallet_coming_soon: 'Bientôt disponible',
    sec_wallet_account_holder: 'Titulaire du compte',
    sec_wallet_account_holder_placeholder: 'Prénom Nom',
    sec_wallet_withdraw_note_before: 'Les retraits bancaires arrivent bientôt. En attendant, contactez-nous à',
    sec_wallet_withdraw_note_after: 'pour recevoir vos gains.',
    sec_wallet_pending: 'Réservations non confirmées',
    sec_wallet_no_pending: 'Aucun paiement en attente.',
    sec_wallet_to_receive: 'Montant concerné',
    sec_wallet_history: 'Historique',
    sec_wallet_empty_title: 'Votre portefeuille est vide',
    sec_wallet_empty_body: 'Publiez un trajet ou répondez à une demande de transport pour commencer à gagner.',
    sec_wallet_publish_trip: 'Publier un trajet',
    sec_wallet_sender_fallback: 'Expéditeur',
    sec_wallet_status_captured: 'Encaissé',
    sec_wallet_status_pending: 'En attente',
    sec_wallet_status_cancelled: 'Annulé',
  },

  en: {
    signup_forgot_hint: "Forgotten your password? The link is on the sign-in page.",
    me_name_locked_hint: "Matches your verified ID and cannot be changed.",
    me_all_parcels_delivered: "Every parcel on this flight has been delivered.",
    me_see_earnings: "See my earnings",
    me_edit: "Edit",
    me_delete: "Delete",
    me_edit_trip: "Edit this trip",
    me_pill_paid: "✓ Paid",
    me_pill_payout_on_way: "⏳ Payment on the way",
    signup_already_title: "You already have an account",
    signup_already_text: "This address is already registered. Sign in instead of creating a new account.",
    signup_spam_hint: "Nothing after a minute or two? Check your spam or junk folder — that is where it usually is.",
    reset_spam_hint: "Nothing after a minute or two? Check your spam or junk folder.",
    send_traveller_receives: "The traveller receives",
    send_you_pay: "You pay",
    home_guides_title: "What do you need to send?",
    home_guides_all: "All our guides →",
    nav_send: 'I need a traveler',
    nav_travel: 'I can carry',
    nav_discover: 'Discover',
    nav_trust: 'Trust',
    nav_my_space: 'My Space',
    nav_start: 'Sign up',
    nav_wallet_title: 'My wallet',
    nav_wallet_label: 'Wallet',
    nav_notifications: 'Notifications',
    nav_menu: 'Menu',

    hero_badge: 'Verified traveler community',
    hero_title_1: 'Someone is already going',
    hero_title_2: 'your way.',
    hero_title_keyword: 'Secure parcel delivery between individuals',
    hero_subtitle: 'Need to send a document, keys or a small parcel? Find a traveller already making the trip, set your price and book securely with Jibly.',
    hero_search_from: 'Departure city',
    hero_search_to: 'Arrival city',
    hero_search_button: 'Find a traveler',
    hero_traveler_prompt: 'Travelling soon?',
    hero_traveler_cta: 'Earn money carrying a parcel',
    search_label_from: 'From',
    search_label_to: 'To',
    search_label_before: 'Before',
    search_button: 'Search',
    search_filters_show: 'Advanced filters',
    search_filters_hide: 'Hide filters',
    search_label_flight_date: 'Flight date',
    login_session_reset_title: 'Your session has been reset.',
    login_session_reset_text: 'Sign back in to continue.',
    login_submit: 'Sign in',
    login_reset_link: 'Trouble signing in? Reset',
    login_forgot: 'Forgot password?',
    login_error_auth: 'That sign-in link is invalid or has expired. Please sign in again.',
    notfound_title: 'Page not found',
    notfound_text: 'This page doesn\'t exist or has moved.',
    notfound_home: 'Back home',
    error_title: 'Something went wrong',
    error_text: 'An unexpected error occurred. Try again, or head back home.',
    error_retry: 'Try again',
    reset_title: 'Forgot password',
    reset_subtitle: 'Enter your email and we\'ll send you a reset link.',
    reset_submit: 'Send reset link',
    reset_sent: 'If an account exists for this email, a reset link is on its way. Check your inbox.',
    reset_new_title: 'New password',
    reset_new_subtitle: 'Choose a new password for your account.',
    reset_new_submit: 'Update password',
    reset_updated: 'Password updated. You can sign in now.',
    reset_back_login: 'Back to sign in',
    reset_error_generic: 'Could not process the request. Please try again.',
    signup_name_placeholder: 'Jane Doe',
    sec_wallet_withdraw_subject: 'Withdrawal of my earnings',
    footer_allowed_items: 'Allowed items',
    footer_route_prefix: 'Parcels',
    footer_all_guides: 'All guides',
    footer_terms: 'Terms',
    footer_privacy: 'Privacy',
    footer_refund: 'Cancellations & refunds',
    legal_english_only: '',
    footer_safety: 'Safety rules',
    pay_security_note: 'Secure payment by Stripe. Your card is authorized but not charged. The amount is only taken if the traveler accepts. If they decline, the authorization is released.',
    pay_submitting: 'Confirming…',
    pay_submit: 'Confirm payment',
    bt_step_booked_short: 'Booked',
    bt_step_handover_short: 'Handed over',
    bt_step_transit_short: 'In transit',
    bt_step_delivered_short: 'Delivered',
    bt_step_paid_short: 'Paid',
    bt_payment_safety: '🔒 Your payment is held securely until delivery is confirmed.',
    disc_clear: 'Clear',
    disc_filter: 'Filter',
    disc_filter_before: 'before {date}',
    disc_filter_budget: 'Max budget',
    disc_filter_trust: 'Trust',
    disc_filter_verified_only: 'Verified identity only',
    disc_tab_travelers: 'Travelers',
    disc_tab_requests: 'Requests',
    disc_heading_travelers: 'Available travelers',
    disc_nearby_title: 'Nearby',
    disc_nearby_sub: 'Same country, but a different city from the one you searched.',
    disc_heading_requests: 'Delivery requests',
    disc_publish_request: 'Post my request',
    disc_publish_trip: 'Post my trip',
    disc_trips_count: 'trips',
    disc_price_from: 'Price',
    disc_can_transport: 'Can transport',
    disc_to_transport: 'To transport',
    disc_book_trip: 'Book this trip',    disc_protection_included: 'service fee included',
    disc_empty_travelers_route: 'No traveler on this route',
    disc_empty_requests_route: 'No request on this route',
    disc_empty_travelers: 'No traveler yet',
    disc_empty_requests: 'No request yet',
    disc_empty_hint_search: 'Try widening your criteria.',
    disc_empty_hint_travelers: 'Post your request - we’ll let you know as soon as a traveler comes your way.',
    disc_empty_hint_requests: 'Post your trip - senders will find you.',
    disc_clear_search: 'Clear search',
    disc_age_today: 'Today',
    disc_age_yesterday: 'Yesterday',
    disc_age_days_ago: '{n} days ago',
    disc_you_receive: 'You’ll receive',
    disc_on_paid: 'of {total} paid',
    disc_i_can_do_it: 'I can transport for this person',
    prof_not_found: 'Profile not found',
    prof_not_found_desc: 'This traveler no longer exists or their profile has been deleted.',
    prof_back_to_travelers: 'Back to travelers',
    prof_traveler: 'Traveler',
    prof_choose_category: 'Choose an item category',
    prof_error_occurred: 'An error occurred',
    prof_identity_verified: 'Identity verified',
    prof_transports_done_one: 'transport completed',
    prof_transports_done_other: 'transports completed',
    prof_verifications: 'Verifications',
    prof_identity_verified_hint: 'ID document + selfie',
    prof_email_confirmed: 'Email confirmed',
    prof_email_confirmed_hint: 'Address verified at sign-up',
    prof_member_since: 'Member since {year}',
    prof_member_recent: 'New member',
    prof_account_age_hint: 'Account age',
    prof_new_traveler: 'New traveler',
    prof_experienced_traveler: 'Experienced traveler',
    prof_trusted_traveler: 'Trusted traveler',
    prof_transports_made_one: '{count} transport made',
    prof_transports_made_other: '{count} transports made',
    prof_open_trips: 'Open trips',
    prof_no_open_trips: '{name} has no open trips at the moment.',
    prof_starting_from: 'Price',
    prof_jibly_protection_included: 'service fee included',
    prof_book_this_trip: 'Book this trip',
    prof_booking_step_1: 'Booking · Step 1/2',
    prof_what_to_send: 'What do you want to send?',
    prof_fill_to_continue: 'Choose a category and describe your parcel to continue.',
    prof_description_optional: 'Description (optional)',
    prof_description_placeholder: 'E.g. a set of keys, an envelope with documents…',
    prof_payment_detail: 'Payment breakdown',
    prof_traveler_compensation: 'Traveler compensation',
    prof_jibly_protection_fee: 'Jibly service fee',
    prof_total: 'Total',
    prof_no_immediate_charge: 'No immediate charge.',
    prof_no_immediate_charge_desc: 'Your card will be authorized, but the payment will only be charged once the traveler agrees.',
    prof_cancel: 'Cancel',
    prof_continue_to_payment: 'Continue to payment',
    prof_payment_step_2: 'Payment · Step 2/2',
    prof_modify: 'Edit',
    prof_saving_booking: 'Saving your booking…',
    prof_payment_authorized: 'Payment authorized',
    prof_payment_authorized_desc_before: 'Your card has been authorized for',
    prof_payment_authorized_desc_after: '. The traveler will be notified and you will receive their decision shortly. No charge has been made yet.',
    prof_view_my_space: 'View my dashboard',
    pay_success_title: 'Payment accepted',
    pay_success_text: 'Your shipment is logged in your space.',
    pay_success_cta: 'View my dashboard',
    prof_close: 'Close',
    env_success_subtitle: 'We\'ll let you know as soon as a traveler matches your route.',
    env_choose_subtitle: 'Book an available traveler, or post a public request.',
    env_fill_route_prompt: 'Fill in the route and date to discover available travelers.',
    env_searching_travelers: 'Searching for travelers…',
    env_travelers_available_one: '1 traveler available',
    env_travelers_available_other: '{count} travelers available',
    env_before_date: 'before {date}',
    env_more_travelers: 'And {count} more travelers…',
    env_none_suitable: 'None of them work for you?',
    env_publish_public_request: 'Post a public request',
    env_no_traveler_on_route: 'No traveler on {from} → {to}',
    env_nearby_routes_intro: 'But here are travelers on nearby routes:',
    env_alternatives_title: 'Close alternatives',
    env_tier_from_country: 'Departing elsewhere in {country}, arriving in {city}',
    env_tier_to_country: 'Departing from {city}, arriving elsewhere in {country}',
    env_tier_both_country: 'Elsewhere in {from} → elsewhere in {to}',
    env_traveler_count_one: '· 1 traveler',
    env_traveler_count_other: '· {count} travelers',
    env_no_traveler_this_route: 'No traveler on this route',
    env_no_traveler_publish_hint: 'Publish your request for free: travellers heading that way will see it and can offer to help. You only pay if you accept an offer.',
    env_publish_free_title: 'Publish your request for free',
    env_publish_free_cta: 'Publish my request',
    env_back_to_travelers: 'Back to travelers',
    env_public_request_title: 'Post a public request',
    env_public_request_subtitle: 'We\'ll notify you as soon as a traveler offers their help.',
    env_creation_failed: 'Creation failed. Please contact support.',
    env_describe_parcel: 'Describe the parcel',
    env_confirm_payment: 'Confirm payment',
    env_book_traveler: 'Book {name}',
    env_fixed_price: 'Fixed price',
    env_close: 'Close',
    env_parcel_category: 'Parcel category',
    env_description_label: 'Description',
    env_description_placeholder: 'Would you like to give more details?',
    env_protection_title: 'Payment held until delivery',
    env_protection_desc: 'The payment is secured: the traveller is paid once delivery is confirmed, or 3 days after proof of delivery if nobody reports a problem.',
    env_continue_to_payment: 'Continue to payment',
    env_traveler_default: 'Traveler',
    env_traveler_default_def: 'The traveler',
    env_trips_completed: '· {count} trips',
    env_book: 'Book',
    voy_subtitle: 'Find a parcel to carry on your flight, or publish your trip.',
    voy_proposals_sent_one: '1 proposal sent',
    voy_proposals_sent_other: '{count} proposals sent',
    voy_proposals_recap_hint: 'You can keep offering your help to other senders below.',
    voy_see_my_proposals: 'View my proposals',
    voy_flight_details: 'Flight details',
    voy_flight_details_required_propose: 'required to offer your help',
    voy_flight_details_required_trust: 'required for trust',
    voy_flight_number_label: 'Flight number (optional)',
    voy_flight_number_invalid: 'Invalid format. E.g. AF1234, RAM 451',
    voy_flight_number_invalid_to: 'Invalid format. E.g. AF1234, RAM 451, TO 8231',
    voy_time_optional: 'Departure time',
    voy_airport_codes_hide: 'Hide airport codes',
    voy_airport_codes_add: 'Add airport codes',
    voy_one_way: 'One way',
    voy_round_trip: 'Round trip',
    voy_return_date_label: 'Return date',
    voy_leg_outbound: 'Outbound',
    voy_leg_return: 'Return',
    voy_leg_none: 'No parcels on this leg yet.',
    voy_nearby_toggle: 'I can pick up / drop off in nearby cities',
    voy_nearby_hint: 'Add the cities around your departure and arrival: senders in those cities will see your trip.',
    voy_nearby_pickup_label: 'I can also pick up in',
    voy_nearby_dropoff_label: 'I can also drop off in',
    voy_nearby_add: '+ Add a city',
    voy_nearby_around: 'Around {city}',
    trip_nearby_badge: '+ nearby cities',
    trip_nearby_pickup: 'Also picks up in:',
    trip_nearby_dropoff: 'Also drops off in:',
    voy_nearby_note_from: 'Pick-up',
    voy_nearby_note_to: 'Drop-off',
    voy_nearby_note_from_rt: 'Pick-up outbound · drop-off on return',
    voy_nearby_note_to_rt: 'Drop-off outbound · pick-up on return',
    voy_nearby_remove: 'Remove {city}',
    voy_optional_paren: '(optional)',
    voy_airport_departure: 'Departure airport',
    voy_airport_arrival: 'Arrival airport',
    voy_fill_route_prompt: 'Fill in the route and date to discover parcels to carry.',
    voy_searching_parcels: 'Searching for parcels…',
    voy_senders_searching_one: '1 sender is looking for a traveler',
    voy_senders_searching_other: '{count} senders are looking for a traveler',
    voy_on_your_route: 'on your route',
    voy_more_requests: 'And {count} more requests…',
    voy_also_visible_prompt: 'Want to be visible to others too?',
    voy_publish_trip: 'Publish my trip',
    voy_no_parcels_title: 'No parcels on this route just yet',
    voy_no_parcels_text: 'Publish your trip - the senders who need it will find you.',
    voy_back_to_parcels: 'Back to parcels',
    voy_publish_trip_subtitle: 'Senders will be able to offer you parcels on this flight.',
    voy_flight_date_label: 'My flight date',
    voy_sender_fallback: 'Sender',
    voy_sender_fallback_def: 'The sender',
    voy_proposal_sent: 'Proposal sent',
    voy_awaiting_response: '· awaiting {name}\'s response',
    voy_locked: 'Locked',
    voy_before_the: '· before',
    voy_before_the_lc: 'before',
    voy_net_for_you: 'net for you',
    voy_propose: 'Offer',
    voy_propose_title: 'Offer my help',
    voy_propose_title_need_flight: 'Enter your flight number and departure time first',
    voy_help_sender: 'Help {name}',
    voy_you_will_receive: 'You\'ll receive',
    voy_close: 'Close',
    voy_what_to_transport: 'What you\'re being asked to carry',
    voy_message_label: 'Message to the sender (optional)',
    voy_message_placeholder: 'Hi, I\'m travelling on exactly this route and would be happy to carry your parcel…',
    voy_how_it_works_next: 'What happens next',
    voy_how_it_works_text: '{name} receives your proposal. If they accept, they pay and the amount is held. You\'ll be credited once delivery is confirmed.',
    voy_cancel: 'Cancel',
    voy_send_proposal: 'Send my proposal',
    voy_send_failed: 'Sending failed. Please try again.',

    how_title: 'How it works',
    how_subtitle: 'Three steps, that\'s it.',
    how_step1_title: 'Post',
    how_step1_text: 'Describe what you want to send.',
    how_step2_title: 'Match',
    how_step2_text: 'Pick a verified traveler.',
    how_step3_title: 'Receive',
    how_step3_text: 'Track your delivery end-to-end.',

    travelers_title: 'Travelers ready to help',
    travelers_subtitle: 'Real, verified, well-rated.',
    travelers_see_all: 'See all',
    travelers_trips: 'trips',

    trust_identity: 'Verified identity',
    trust_data: 'Protected data',
    trust_messaging: 'Secure messaging',
    trust_support: '7/7 support',
    home_trust_title: 'Four pillars, one simple promise.',

    testimonial_quote: 'I sent my mum\'s papers from Brussels. Received in 36h. Pure magic.',
    testimonial_author: 'Salma - Casablanca',
    hiw_send_title: 'How to send your item',
    hiw_send_1: 'Every traveler names their own price. Pick the one that suits you, or post your request with your own budget.',
    hiw_send_2: 'Book and pay securely. The money is held until delivery.',
    hiw_send_3: 'Hand over your item with a code. On delivery, the traveler is paid.',
    hiw_send_cta: 'Send an item',
    hiw_transport_title: 'How to transport an item',
    hiw_transport_1: 'Post your flight and set the price you want to be paid. You decide, not Jibly.',
    hiw_transport_2: 'Accept and carry the item. You must always inspect it before leaving.',
    hiw_transport_3: 'Deliver with a code and get paid.',
    hiw_transport_cta: 'Post a trip',
    hiw_eyebrow: 'How it works',
    hiw_send_s1t: 'Compare prices',
    hiw_send_s2t: 'Book securely',
    hiw_send_s3t: 'Get your parcel',
    hiw_transport_s1t: 'Set your price',
    hiw_transport_s2t: 'Carry the item',
    hiw_transport_s3t: 'Deliver and get paid',

    cta_ready: 'Ready to start?',
    cta_subtitle: 'Post your request in 2 minutes.',
    cta_send_btn: 'Send something',
    cta_travel_btn: 'I\'m traveling soon',

    send_title: 'Send something',
    send_subtitle: 'Takes 2 minutes.',
    send_step_route: 'Route',
    send_step_item: 'Item',
    send_step_details: 'Details',
    send_step_confirm: 'Confirm',
    send_route_title: 'From where to where?',
    send_label_from: 'From',
    send_label_to: 'To',
    send_placeholder_from: 'Pick departure city',
    send_placeholder_to: 'Pick arrival city',
    send_label_date: 'Preferred date',
    send_item_title: 'What are you sending / receiving?',
    send_item_name_label: 'Parcel title',
    send_item_name_placeholder: 'E.g. my house key, birth certificate, medication…',
    send_label_description: 'Description',
    send_placeholder_description: 'E.g. birth certificate, in an unsealed envelope',
    send_recipient_label: 'Who collects the parcel on arrival?',
    send_recipient_me: 'Me',
    send_recipient_other: 'Someone else',
    send_recipient_rel_label: 'Who are they to you?',
    send_recipient_rel_placeholder: 'E.g. my mother, my brother, a friend',
    send_recipient_code_notice:
      'At delivery, they are the one who gives the code to the traveller. You will receive that code — remember to pass it on, or the delivery cannot be confirmed.',
    send_prescription_required: 'Prescription required',
    send_upload_prescription: 'Upload prescription',
    send_forbidden_title: 'Forbidden items',
    send_details_title: 'When and how much?',
    send_label_urgency: 'Urgency',
    send_label_budget: 'Proposed budget',
    send_budget_hint_low: 'Below €15, few travelers will take your package and you may not find a match at all. You\'re still free to publish at whatever amount you like.',
    send_confirm_title: 'All good?',
    send_recap_route: 'Route',
    send_recap_date: 'Date',
    send_recap_item: 'Item',
    send_recap_urgency: 'Urgency',
    send_recap_budget: 'Budget',
    send_terms: 'I understand Jibly is a matching platform. I\'m responsible for verifying my item is allowed.',
    send_publish: 'Publish',
    send_success_title: 'It\'s live!',
    send_success_text: 'We\'ll let you know as soon as a traveler matches your route.',
    send_success_see_travelers: 'See travelers',
    send_success_back: 'Back to home',

    trip_title: 'I\'m traveling soon',
    trip_subtitle: 'Help someone, earn a bit along the way.',
    trip_step_route: 'Route',
    trip_step_space: 'Space',
    trip_step_identity: 'Identity',
    trip_step_validation: 'Validation',
    trip_route_title: 'Your trip',
    trip_label_time: 'Departure time',
    trip_space_title: 'What can you carry?',
    trip_label_min_comp: 'Minimum compensation accepted',
    trip_min_comp_hint: 'You receive this amount exactly, once the delivery is confirmed.',
    trip_min_comp_hint_band: 'Between €15 and €20 you have the best chance of finding a sender. You receive this amount exactly.',
    trip_min_comp_hint_high: 'Above €30, few senders accept. The trips that actually get taken sit mostly between €15 and €20.',
    trip_accepted_categories_label: 'What you\'re willing to carry',
    trip_accepted_categories_hint: 'Pick what you\'re comfortable with. You can always decline at handover.',
    trip_identity_title: 'Verify your identity',
    trip_identity_subtitle: 'Optional but recommended. Verified profiles get 3× more requests.',
    trip_identity_benefit_1: '"Verified" badge on your profile',
    trip_identity_benefit_2: 'More visibility',
    trip_identity_benefit_3: 'A more confident community',
    trip_upload_id: 'Upload ID document',
    trip_validation_title: 'Your commitments',
    trip_engagement_1: 'I only carry allowed items',
    trip_engagement_2: 'I check the contents before departure',
    trip_engagement_3: 'I handle items with care and confidentiality',
    trip_engagement_4: 'I hand the item to the right person',
    trip_engagement_terms: 'I commit to these rules and accept Jibly\'s terms of use.',
    trip_publish: 'Publish my trip',
    trip_success_title: 'Safe travels ✈️',
    trip_success_text: 'Your trip is live. We\'ll let you know if someone wants to send something.',

    matches_title: 'Available travelers',
    matches_subtitle: 'people ready to help.',
    matches_empty_title: 'No travelers right now',
    matches_empty_text: 'Post your request - we\'ll notify you as soon as someone matches.',
    matches_empty_filtered: 'No traveler matches these filters. Try widening them.',
    matches_total: 'total',
    matches_filters: 'Filters',
    matches_filter_from: 'From',
    matches_filter_to: 'To',
    matches_filter_before: 'Before',
    matches_filter_max_price: 'Max budget',
    matches_filter_verified: 'Verified ID',
    matches_filter_clear: 'Clear filters',
    matches_publish_btn: 'Post my request',
    matches_from: 'From',
    matches_to: 'To',
    matches_contact: 'Contact',
    matches_min: 'Price',

    trust_eyebrow: 'Safety & trust',
    trust_hero_title: 'Travel safely, send confidently',
    trust_hero_subtitle: 'Jibly helps trusted travelers and senders connect for small personal item deliveries.',
    trust_intent_title: 'A platform, not a carrier',
    trust_intent_text: 'Jibly does not move anything physically. We make the connection happen. Travelers decide, in conscience, what they\'re willing to carry.',
    trust_faq_title: 'Your questions, answered',

    trust_q1_question: 'What can I send?',
    trust_q1_intro: 'Jibly is designed for small personal items:',
    trust_q1_item_1: 'Administrative documents',
    trust_q1_item_2: 'Forgotten keys',
    trust_q1_item_3: 'Personal belongings left behind',
    trust_q1_item_4: 'Small everyday items',
    trust_q1_note: 'Anything illegal, dangerous, suspicious, or prohibited by law is strictly off-limits.',

    trust_q2_question: 'Does the traveler verify the item?',
    trust_q2_text: 'Yes - always. Before accepting, the traveller must be able to see what they will be carrying. Medication can stay in its original manufacturer packaging — what matters is that the traveller can see what it is. What they must never accept is an opaque or resealed parcel they cannot check.',

    trust_q3_question: 'Who is responsible for the transported item?',
    trust_q3_text: 'The sender and the traveler are both responsible for the exchange. They must comply with airline, airport, customs, and local rules. Jibly is a matching platform - we do not physically transport anything.',

    trust_q4_question: 'Can I transport medication?',
    trust_q4_text: 'Some medications are regulated depending on the country. A traveler should only accept medication when it\'s legally authorized and comes with a valid prescription or proper documentation.',

    trust_q5_question: 'How does Jibly build trust?',
    trust_q5_intro: 'A few simple things, designed to reassure you:',
    trust_q5_item_1: 'Verified profiles (email, identity)',
    trust_q5_item_2: 'Full trip history',
    trust_q5_item_3: 'Ratings and reviews after every exchange',
    trust_q5_item_4: 'A responsible, supportive community',

    trust_q6_question: 'What items are forbidden?',
    trust_q6_intro: 'For everyone\'s safety, the following don\'t belong on Jibly:',
    trust_q6_item_1: 'Illegal substances',
    trust_q6_item_2: 'Weapons or dangerous items',
    trust_q6_item_3: 'Flammable or toxic products',
    trust_q6_item_4: 'Unidentified or unexplained sealed packages',
    trust_q6_item_5: 'Counterfeit goods',
    trust_q6_item_6: 'Anything prohibited by customs or airlines',

    trust_footer_title: 'A question before you start?',
    trust_footer_text: 'Our team replies within 24h. And you can report any behavior at any time.',
    trust_footer_cta: 'Post a request',

    me_title: 'My Space',
    me_tab_overview: 'Overview',
    me_tab_requests: 'My sends',
    me_tab_trips: 'My trips',
    me_tab_matches: 'Matches',
    me_tab_profile: 'Profile',
    me_stats_active: 'Active requests',
    me_stats_pending: 'Pending',
    me_stats_earned: 'Earned',
    me_stats_completed: 'Deliveries',
    me_section_my_requests: 'My posted sends',
    me_section_my_trips: 'My posted trips',
    me_section_pending_matches: 'Pending requests',
    me_section_active: 'Active deliveries',
    me_section_completed: 'Completed deliveries',
    me_section_profile: 'My profile',
    me_empty_requests: 'No sends yet.',
    me_empty_trips: 'No trips yet.',
    me_empty_matches: 'No pending matches.',
    me_new_request: 'New send',
    me_new_trip: 'New trip',
    me_status_pending: 'Pending',
    me_status_open: 'Open',
    me_status_matched: 'Matched',
    me_status_in_transit: 'In transit',
    me_status_completed: 'Completed',
    me_status_cancelled: 'Cancelled',
    me_payment_pending: 'Payment pending',
    me_payment_held: 'Held',
    me_payment_released: 'Released',
    me_profile_name: 'Full name',
    me_profile_email: 'Email',
    me_profile_phone: 'Phone',
    me_profile_verification: 'Verification',
    me_profile_verify_now: 'Verify my identity',

    common_back: 'Back',
    common_next: 'Next',
    common_cancel: 'Cancel',
    common_close: 'Close',
    gate_identity_required:
      'Verify your identity to continue. Required before booking, offering help or accepting a request. ID document + selfie, free and encrypted by Stripe.',
    verify_to_accept_title: 'Verify your identity to continue',
    gate_identity_accept:
      'Someone wants you to carry their parcel. To accept, first verify your identity: ID document + selfie, 2 minutes with Stripe. Free and encrypted.',
    identity_reminder_title: 'Your trip goes live right away',
    identity_reminder_body:
      'But as soon as a sender wants you to carry something, you will need to verify your identity with Stripe (ID document + selfie) before you can accept. We recommend doing it now: it takes 2 minutes and makes your profile more trustworthy.',
    identity_reminder_cta: 'Verify my identity now',
    common_save: 'Save',
    common_loading: 'Loading...',
    common_optional: 'optional',
    common_eur: '€',
    common_message: 'Message',
    common_search_placeholder: 'Search a city or country...',
    common_no_results: 'No city found',
    common_clear: 'Clear',

    picker_country_placeholder: 'Country',
    picker_city_placeholder: 'City',
    picker_place_placeholder: 'City, country',
    picker_use_custom: 'Use "{q}"',
    picker_no_place: 'No place found',
    picker_country_input_placeholder: 'Type the country…',
    picker_city_input_placeholder: 'Type the city…',
    picker_search_country: 'Search a country or city…',
    picker_search_city: 'Search a city…',
    picker_cities_label: 'Cities',
    picker_locate: 'Use my location',
    picker_locating: 'Locating…',
    picker_other_country: 'Other country - type manually',
    picker_other_city: 'Other city - type manually',
    picker_geo_unavailable: 'Geolocation unavailable.',
    picker_geo_denied: 'Location denied. Pick your country manually.',
    picker_back_countries: 'Back to country list',
    picker_back_cities: 'Back to city list',
    error_same_route: 'Departure and arrival must be different.',

   cat_documents: 'Documents',
    cat_documents_desc: 'Papers, contracts, certificates',
    cat_keys: 'Keys',
    cat_keys_desc: 'Home, car',
    cat_small: 'Small items',
    cat_small_desc: 'Glasses, book, keepsakes',
    cat_clothes: 'Clothing',
    cat_clothes_desc: 'Clothes, accessories, shoes',
    cat_electronics: 'Light electronics',
    cat_electronics_desc: 'Chargers, cables, earphones',
    cat_otc: 'Over-the-counter medication',
    cat_otc_desc: 'Paracetamol, vitamins (no prescription)',
    send_certify_label: 'I certify that the described item is legal, that it matches exactly the description and photos provided, and that it can be carried legally in the departure country, the arrival country and under the airline\'s rules. I understand the traveler will inspect the item and may refuse to carry it if in doubt.',
    send_certify_otc_disclaimer: 'Medication must be over-the-counter, in its original manufacturer packaging, max 2 units. The traveller must be able to see what it is. I assume legal responsibility for the content.',
    safety_vague_desc: 'Please describe the item precisely. The traveler must know exactly what they\'re carrying.',
    safety_sensitive_alert: 'This item may be regulated depending on the country, airline or customs. The traveler must be able to check the contents and refuse without penalty.',
    trip_verify_content_label: 'I have verified the content before accepting to carry it.',
    urgency_standard: 'Standard',
    urgency_standard_hint: '2 weeks',
    urgency_fast: 'Fast',
    urgency_fast_hint: '7 days',
    urgency_urgent: 'Urgent',
    urgency_urgent_hint: '48-72h',

    space_envelope: 'Envelope',
    space_envelope_size: 'up to 200g',
    space_pouch: 'Pouch',
    space_pouch_size: 'up to 500g',
    space_bag: 'Small item',
    space_bag_size: 'up to 1.5 kg',

    verif_trusted: 'Trusted member',
    verif_id: 'Verified identity',
    verif_pending: 'ID checked before accepting',
    verif_pending_hint: 'Jibly checks their ID document + a selfie before they can accept your parcel. Without this check, the booking cannot be confirmed.',
    verif_email: 'Email confirmed',
    verif_none: 'Not verified',

    footer_tagline: 'A verified traveller community, on your routes.',
    footer_platform: 'Platform',
    footer_trust: 'Trust',
    footer_community: 'Community',

    admin_badge: 'Admin',
    admin_title: 'Moderation',
    admin_tab_overview: 'Overview',
    admin_tab_requests: 'Requests',
    admin_tab_trips: 'Trips',
    admin_tab_reports: 'Reports',
    admin_tab_users: 'Users',
    admin_tab_matches: 'Matches',
    admin_kpi_active_requests: 'Active requests',
    admin_kpi_weekly_trips: 'Trips this week',
    admin_kpi_matches: 'Successful matches',
    admin_kpi_open_reports: 'Open reports',
    admin_recent_activity: 'Recent activity',
    admin_queue: 'Queue',
    admin_col_sender: 'Sender',
    admin_col_traveler: 'Traveler',
    admin_col_route: 'Route',
    admin_col_category: 'Category',
    admin_col_date: 'Date',
    admin_col_action: 'Action',
    admin_col_space: 'Space',
    admin_col_compensation: 'Compensation',
    admin_col_status: 'Status',
    admin_col_amount: 'Amount',
    admin_action_approve: 'Approve',
    admin_action_reject: 'Reject',
    admin_action_review: 'Review',
    admin_action_ignore: 'Ignore',
    admin_status_accepted: 'accepted',
    admin_status_in_progress: 'in progress',
    admin_status_delivered: 'delivered',
    admin_report_by: 'By',
    admin_report_concerns: 'concerns',
    admin_severity_high: 'high',
    admin_severity_medium: 'medium',
    admin_trips_count: 'trips',
    admin_starts_at: 'price',
    admin_ago_min: '{n} min ago',
    admin_ago_hour: '{n}h ago',
    admin_activity_trip_validated: 'Yasmine B. - trip validated',
    admin_activity_new_request: 'New request from Lila M.',
    admin_activity_report: 'Report #4821',
    admin_activity_id_verified: 'Karim T. - ID verified',

    auth_login_title: 'Welcome back.',
    auth_login_subtitle: 'Sign in to manage your trips and shipments.',
    auth_signup_title: 'Create your account.',
    auth_signup_subtitle: 'A few seconds and you\'re in.',
    auth_email: 'Email',
    auth_password: 'Password',
    auth_password_hint: '8 characters minimum.',
    auth_password_show: 'Show password',
    auth_password_hide: 'Hide password',
    auth_full_name: 'Full name',
    auth_login_btn: 'Sign in',
    auth_signup_btn: 'Create account',
    auth_send_magic: 'Send magic link',
    auth_tab_password: 'Password',
    auth_tab_magic: 'Magic link',
    auth_magic_sent_title: 'Link sent.',
    auth_magic_sent_text: 'Check your inbox. Link sent to',
    auth_check_email_title: 'Confirm your email.',
    auth_check_email_text: 'A confirmation email has been sent to',
    auth_no_account: 'No account yet?',
    auth_has_account: 'Already registered?',
    auth_signup_link: 'Create account',
    auth_login_link: 'Sign in',
    auth_logout: 'Sign out',
    account_danger_zone: 'Danger zone',
    account_delete_title: 'Delete my account',
    account_delete_text: 'This is permanent. Your trips, requests and messages will be removed.',
    account_delete_btn: 'Delete my account',
    account_delete_confirm_title: 'Really delete your account?',
    account_delete_confirm_text: 'To confirm, type',
    account_delete_confirm_btn: 'Yes, delete permanently',
    account_delete_cancel: 'Cancel',
    account_delete_typing_label: 'Type the word above to confirm',
    account_delete_typing_placeholder: 'delete',
    auth_error_generic: 'Something went wrong. Try again.',
    auth_login_required: 'Sign in to access this page.',
    loading: 'Loading…',
    empty_my_requests: 'No shipments yet.',
    empty_my_trips: 'No trips yet.',
    empty_open_trips: 'No travelers available for this route.',

    // Notifications dropdown
    notif_mark_all_read: 'Mark all read',
    notif_empty: 'No notifications yet.',
    notif_see_all: 'See all notifications',
    notif_view_details: 'View details',
    notif_my_messages: 'My messages',
    notif_time_now: 'just now',
    notif_time_min: '{n} min ago',
    notif_time_hour: '{n}h ago',
    notif_time_day: '{n}d ago',

    // Chat
    chat_qr_address_label: '📍 Address',
    chat_qr_address_text: 'Here is the address: ',
    chat_qr_parcel_label: '📦 The parcel',
    chat_qr_parcel_text: 'About the parcel: ',
    chat_qr_arriving_label: '🕐 Almost there',
    chat_qr_arriving_text: 'Almost there 🙂',
    chat_qr_code_label: '🔑 Handover code',
    chat_qr_code_text: 'What is the handover code?',
    chat_traceability_notice:
      'Keep your exchanges on Jibly: it lets us track the parcel and protect you in case of a dispute.',
    chat_code_hint_handover_sender:
      'When you hand the parcel to {name}, they give you a 4-digit code: enter it.',
    chat_code_hint_handover_traveler:
      'When {name} hands you the parcel, give them your 4-digit code.',
    chat_code_hint_delivery_traveler:
      'On delivery, the recipient gives you a 4-digit code: enter it.',
    chat_code_hint_delivery_sender:
      'On delivery, you (or whoever receives it) give the delivery code to {name}.',
    chat_empty_line1: 'No messages yet.',
    chat_empty_line2: 'Say hi to {name} 👋',
    chat_input_placeholder: 'Message {name}…',
    chat_load_error: 'Failed to load',
    chat_no_email: 'For your safety, email addresses can’t be sent here. Keeping the conversation on Jibly is what lets us step in if something goes wrong.',
    chat_no_phone: 'For your safety, phone numbers can’t be sent here. Keeping the conversation on Jibly is what lets us step in if something goes wrong.',
    chat_send_error: 'Failed to send',
    chat_send_error_retry: 'Failed to send. Try again.',
    chat_close: 'Close',
    chat_send: 'Send',
    chat_hide: 'Hide',

    // Trust / FAQ page
    tp_hero_badge: 'Peace of mind with Jibly',
    tp_hero_title: 'Send and travel',
    tp_hero_title_accent: 'with total peace of mind.',
    tp_hero_subtitle: 'Jibly isn\'t a courier like DHL. It\'s a platform that connects everyday people to each other - with all the safeguards of a real marketplace.',
    tp_how_eyebrow: 'How it works',
    tp_how_title: 'Three simple steps',
    tp_how_step1_title: 'Find a traveler',
    tp_how_step1_body: 'Post your request or reach out directly to a traveler whose trip matches what you need.',
    tp_how_step2_title: 'Book with confidence',
    tp_how_step2_body: 'Your payment is held safely on the platform. The traveler only gets paid once delivery is confirmed.',
    tp_how_step3_title: 'Get your parcel',
    tp_how_step3_body: 'The traveler hands it over in person. You confirm receipt with a unique code - and that\'s what releases the payment.',
    tp_pay_eyebrow: 'Secure payment',
    tp_pay_title: 'Your money stays',
    tp_pay_title_line2: 'safe and sound.',
    tp_pay_body: 'Your payment is held on the platform the moment you book. The traveler only receives the money once you\'ve confirmed delivery yourself, using a unique 4-digit code.',
    tp_pay_stripe_badge: 'Powered by Stripe - the global leader in payments',
    tp_pay_step1: 'Booking confirmed',
    tp_pay_step2: 'Handed over in person',
    tp_pay_step3: 'In transit',
    tp_pay_step4: 'Delivery confirmed',
    tp_pay_step5: 'Payment released',
    tp_pay_footnote: '🔒 Your payment is secured until the delivery is confirmed.',
    tp_pillars_eyebrow: 'How you are protected',
    tp_pillars_title: 'Four pillars of safety',
    tp_pillar1_title: 'Verified identities',
    tp_pillar1_body: 'Photo ID and a biometric selfie through Stripe Identity, for senders and travellers alike.',
    tp_pillar2_title: 'Payment held until delivery',
    tp_pillar2_body: 'The payment is secured, and the traveller is paid once the delivery is confirmed.',
    tp_pillar3_title: 'Double confirmation',
    tp_pillar3_body: 'Unique 4-digit codes for handover and delivery. No room for doubt.',
    tp_pillar4_title: 'Help when something goes wrong',
    tp_pillar4_body: 'Our team can look into reports and step in where needed.',
    tp_allowed_title: 'Not everything can be sent.',
    tp_allowed_body: 'To protect our travelers and stay fully within the law, certain categories of items are strictly forbidden (cash, weapons, valuables, and more).',
    tp_allowed_cta: 'See the full list',
    tp_faq_eyebrow: 'Frequently asked questions',
    tp_faq_title: 'Your questions, answered',
    tp_faq_q1: 'Does Jibly carry the parcels itself?',
    tp_faq_a1: 'No. Jibly is a platform that connects everyday people. We don\'t carry anything ourselves - it\'s travelers already making the trip who agree to bring your parcel along.',
    tp_faq_q2: 'How am I protected?',
    tp_faq_a2: 'Your payment is secured and only reaches the traveller once the delivery is confirmed. If nobody confirms but the traveller has uploaded proof of delivery, the payment is released automatically after 3 days — unless you report a problem before then. If something goes wrong you can report it from your account, and our team can look into it and step in.',
    tp_faq_q3: 'What happens if someone doesn\'t keep their commitment?',
    tp_faq_a3: 'Every user\'s identity is verified through Stripe Identity (photo ID + selfie), which lets us follow up on abusive behaviour. You can report any problem from your account: our team reviews reports and can restrict an account where that is warranted.',
    tp_faq_q4: 'Can I send anything I want?',
    tp_faq_a4: 'No. For everyone\'s safety, certain categories of items are forbidden (cash, jewelry, weapons, hazardous goods, and so on). Check our "Allowed items" page for the full list.',
    tp_faq_q5: 'Can I send something valuable?',
    tp_faq_a5: 'Jibly is built for everyday items: documents, keys, small personal belongings, and over-the-counter medication. High-value items, jewellery and cash are not allowed — see the "Allowed items" page.',
    tp_contact_title: 'Still have a question?',
    tp_contact_body_before: 'Drop us a line at',
    tp_contact_body_after: '- we get back to you as soon as we can.',
    tp_cta_title: 'Ready to give it a try?',
    tp_cta_body: 'Join the Jibly community of travellers and senders. You only pay once a traveller takes your parcel on.',
    tp_cta_send: 'Send a parcel',
    tp_cta_travel: 'Offer a trip',

    // CGU + objets-autorises
    cgu_back_home: 'Back to home',
    cgu_badge: 'Terms of Service',
    cgu_title: 'Jibly Terms of Service',
    cgu_last_updated: 'Last updated: {date}',
    cgu_review_note: 'English translation provided for convenience. Please have it reviewed by a legal professional before relying on it.',
    cgu_intro: 'Welcome to Jibly. By using our platform, you accept the terms set out below. We have tried to make them as short and clear as possible, but reading them is important to understand your rights and responsibilities.',
    cgu_s1_title: 'Nature of the platform',
    cgu_s1_p1: 'Jibly is a matchmaking platform connecting travelers (occasional carriers) with senders who wish to send a personal item. Jibly is not a carrier, does not physically handle any parcel, and assumes no liability for the transport itself.',
    cgu_s1_p2: 'The transport agreement is concluded directly between the sender and the traveler. Jibly facilitates their connection, secures the payment, and provides communication tools, but is not a party to the transport agreement.',
    cgu_s2_title: 'Registration and account',
    cgu_s2_p1: 'Registration is free and reserved for adults. You agree to provide accurate information (name, email, phone). Identity verification may be required for certain features.',
    cgu_s2_p2: 'You are responsible for keeping your credentials confidential. Any use of your account is presumed to be made by you.',
    cgu_s3_title: 'Allowed and forbidden items',
    cgu_s3_p1: 'Jibly operates on the principle of a positive list: only the explicitly authorized categories of items may be transported. Any other item is forbidden by default.',
    cgu_s3_p2: 'The authorized categories are: documents, keys, personal items, clothing, light electronics, and over-the-counter medication (without prescription, in its sealed original packaging, max. 2 units).',
    cgu_s3_p3: 'The following are strictly forbidden, without exception and without being an exhaustive list: cash, prescription medication, drugs and narcotics, weapons, counterfeit goods, jewelry and luxury items (value > €500), hazardous products, alcohol, tobacco and regulated products, and any item prohibited by customs or by the laws of the country of departure or arrival.',
    cgu_s3_p4_pre: 'The full, illustrated list is available on',
    cgu_s3_p4_link: 'the Allowed Items page',
    cgu_s3_p4_post: '.',
    cgu_s4_title: 'Dual declaration of contents',
    cgu_s4_p1: 'Before any transport, the sender and the traveler must each certify the contents of the parcel:',
    cgu_s4_li1: 'The sender certifies that the described contents are accurate and contain no forbidden product.',
    cgu_s4_li2: 'The traveler inspects the contents before agreeing to carry them and remains free to refuse at any time.',
    cgu_s4_p2: 'Any false declaration engages the personal liability of its author, including under criminal and customs law.',
    cgu_s5_title: 'Payment and compensation',
    cgu_s5_p1: 'Payment is made via Stripe at the time of booking and held in escrow by Jibly. The traveler receives their compensation only after the sender confirms delivery using the delivery code.',
    cgu_s5_p2: 'Jibly charges a commission on each successful transaction. The price breakdown is displayed before each party confirms.',
    cgu_s6_title: 'Handover and delivery codes',
    cgu_s6_p1: 'Each booking generates two confidential 4-digit codes: a handover code (held by the sender) and a delivery code (held by the traveler). These codes must never be shared outside the moment of the in-person meeting. The release of payment depends on their correct entry by the receiving party.',
    cgu_s7_title: 'Prohibited conduct and exclusion',
    cgu_s7_p1: 'The following conduct results in the permanent suspension of the account, without notice or refund:',
    cgu_s7_li1: 'Transporting a forbidden item (see article 3)',
    cgu_s7_li2: 'False declaration of contents',
    cgu_s7_li3: 'Attempting to pay outside the platform',
    cgu_s7_li4: 'Identity theft or fraudulent multiple accounts',
    cgu_s7_li5: 'Harassment, threats, or discrimination toward another user',
    cgu_s7_li6: 'Attempting to circumvent the handover / delivery codes',
    cgu_s7_p2: 'In the event of a violation, Jibly reserves the right to:',
    cgu_s7_li7: 'Permanently suspend the account',
    cgu_s7_li8: 'Retain evidence (messages, photos, account data) for legal purposes',
    cgu_s7_li9: 'Transmit information to the competent authorities (police, customs, courts)',
    cgu_s7_li10: 'Refuse any refund of amounts paid',
    cgu_s8_title: 'Reporting',
    cgu_s8_p1: 'Any user can report suspicious conduct, a non-compliant parcel, or a violation of these terms via the "Report" button available in the app. Reports are handled as promptly as possible and confidentially.',
    cgu_s9_title: 'Limitation of liability',
    cgu_s9_p1: 'Jibly makes its best efforts to facilitate a safe experience but cannot guarantee the outcome of every transport. Jibly\'s liability is limited to the services it provides directly (matchmaking, escrow, messaging).',
    cgu_s9_p2: 'In the event of a dispute between a sender and a traveler, Jibly may act as a mediator via the Dispute feature, but does not replace a court of law. Final responsibility for the transport, the items carried, and compliance with local laws lies with the users.',
    cgu_s10_title: 'Personal data',
    cgu_s10_p1: 'Your data is processed in accordance with the GDPR. You can export or delete your data at any time from your personal account. Conversations, transactions, and reports may be retained for up to 5 years for legal and security reasons.',
    cgu_s11_title: 'Changes to the terms',
    cgu_s11_p1: 'Jibly may update these Terms. Users will be notified by email in the event of a substantial change. Continued use after notification constitutes acceptance.',
    cgu_s12_title: 'Governing law and jurisdiction',
    cgu_s12_p1: 'These terms are governed by French law. In the event of a dispute and failing an amicable settlement, the French courts have sole jurisdiction, subject to the mandatory provisions applicable to consumers.',
    cgu_callouts_title: 'The 4 key points',
    cgu_callout1_title: 'Dual declaration',
    cgu_callout1_body: 'Sender and traveler each certify the contents before transport.',
    cgu_callout2_title: 'Permanent suspension',
    cgu_callout2_body: 'Any false declaration or forbidden item leads to permanent exclusion.',
    cgu_callout3_title: 'Cooperation with authorities',
    cgu_callout3_body: 'Jibly retains evidence and cooperates with police and customs.',
    cgu_callout4_title: 'Reporting',
    cgu_callout4_body: 'Any user can report suspicious conduct at any time.',
    cgu_cta_text: 'A question before you get started?',
    cgu_cta_button: 'See our Peace-of-Mind FAQ',
    oa_badge: 'Usage policy',
    oa_hero_title: 'What can you carry on Jibly?',
    oa_hero_subtitle: 'For everyone\'s safety, Jibly limits shipments to a specific list of categories. Any other type of item is forbidden.',
    oa_allowed_eyebrow: 'Allowed - Exhaustive list',
    oa_allowed_heading: 'The only transportable categories',
    oa_allowed1_label: 'Documents',
    oa_allowed1_examples: 'Administrative papers, mail, certificates, contracts',
    oa_allowed2_label: 'Keys',
    oa_allowed2_examples: 'Forgotten keys, spares, professional keys',
    oa_allowed3_label: 'Personal items',
    oa_allowed3_examples: 'Souvenirs, books, small non-valuable gifts',
    oa_allowed4_label: 'Clothing',
    oa_allowed4_examples: 'Clothes, textile accessories, shoes',
    oa_allowed5_label: 'Light electronics',
    oa_allowed5_examples: 'Chargers, cables, earphones, small accessories',
    oa_allowed6_label: 'Over-the-counter medication',
    oa_allowed6_examples: 'Doliprane, vitamins, parapharmacy - see conditions below',
    oa_otc_title: 'Over-the-counter medication - strict conditions',
    oa_otc_p1: 'Only medication available without a prescription and legally available in both countries is accepted (Doliprane, Efferalgan, vitamins, parapharmacy).',
    oa_otc_p2: 'Maximum quantity: 2 units per product, in their original manufacturer packaging — which the traveller must be able to see and identify. The sender declares and assumes legal responsibility for the contents.',
    oa_otc_p2_emphasis: 'Prescription medication remains strictly forbidden.',
    oa_forbidden_eyebrow: 'Forbidden',
    oa_forbidden_heading: 'Examples of forbidden items',
    oa_forbidden_subtitle: 'Non-exhaustive list. By default, anything not in the list of authorized categories is forbidden.',
    oa_forbidden_tag: 'Forbidden',
    oa_forbidden1_label: 'Cash',
    oa_forbidden1_reason: 'No amount, in any currency.',
    oa_forbidden2_label: 'Prescription medication',
    oa_forbidden2_reason: 'A prescription is personal. Transport prohibited by law.',
    oa_forbidden3_label: 'Drugs and narcotics',
    oa_forbidden3_reason: 'Any illicit substance, without exception.',
    oa_forbidden4_label: 'Weapons',
    oa_forbidden4_reason: 'All categories, including replicas and bladed weapons.',
    oa_forbidden5_label: 'Counterfeit goods',
    oa_forbidden5_reason: 'Products infringing intellectual property rights.',
    oa_forbidden6_label: 'Jewelry and luxury items',
    oa_forbidden6_reason: 'Jewelry, watches, designer bags, items > €500.',
    oa_forbidden7_label: 'Hazardous products',
    oa_forbidden7_reason: 'Flammable liquids, gases, unprotected lithium batteries.',
    oa_forbidden8_label: 'Regulated products',
    oa_forbidden8_reason: 'Alcohol, tobacco, goods subject to customs restrictions.',
    oa_consequences_title: 'Consequences of a violation',
    oa_consequences_p1: 'Any parcel containing a forbidden item can lead to the',
    oa_consequences_strong1: 'suspension',
    oa_consequences_p2: 'of the account concerned, the',
    oa_consequences_strong2: 'retention of evidence',
    oa_consequences_p3: 'for legal purposes and, where necessary, its',
    oa_consequences_strong3: 'transmission to the relevant',
    oa_consequences_p4: 'authorities.',
    oa_dd_eyebrow: 'Dual declaration',
    oa_dd_title: 'A two-step verification',
    oa_dd_subtitle: 'For a shipment to be accepted, the sender and the traveler must each confirm the contents.',
    oa_dd_card1_title: 'The sender certifies the contents',
    oa_dd_card1_quote: '"I certify that the described contents are accurate and that they contain no forbidden product."',
    oa_dd_card2_title: 'The traveler inspects before accepting',
    oa_dd_card2_quote: '"I have inspected the contents before agreeing to carry them."',
    oa_dd_card3_title: 'Reporting and right of exclusion',
    oa_dd_card3_body: 'Any user can report a suspicious parcel. The traveler can refuse without penalty. Jibly reserves the right to suspend any account in the event of a violation.',
    oa_cta_title: 'Learn more about Jibly safety',
    oa_cta_subtitle: 'Discover how we protect your payment, verify identities, and handle disputes.',
    oa_cta_button: 'Read our trust policy',

    // My Space dashboard
    me2_role_sender: 'Sender',
    me2_role_sender_lc: 'the sender',
    me2_role_traveler: 'Traveler',
    me2_role_traveler_lc: 'the traveler',
    me2_role_someone: 'Someone',
    me2_tab_trips: 'My trips',
    me2_tab_sends: 'My shipments',
    me2_delivery_code_unavailable: 'Delivery code unavailable. Please reload the page or contact support.',
    me2_pickup_code_unavailable: 'Code unavailable. Please reload the page or contact support.',
    me2_receipt_recorded_transfer_pending: 'Your receipt was recorded, but the transfer to the traveler is still pending. We\'re on it.',
    me2_wallet_label: 'My wallet',
    me2_wallet_total_received: 'Total payments received for packages you\'ve carried.',
    me2_wallet_empty_hint: 'Your earnings will show up here as soon as you accept your first request.',
    me2_withdraw_earnings: 'Withdraw my earnings',
    me2_coming_soon: 'Coming soon',
    me2_withdraw_modal_title: 'Withdrawals are coming soon',
    me2_withdraw_modal_text: 'We\'re setting up secure bank transfers. In the meantime, your earnings are safely held on Jibly and we\'ll reach out to you directly to send them your way.',
    me2_your_balance: 'Your balance',
    me2_withdraw_question: 'Have a question? Write to us at',
    me2_got_it: 'Got it',
    me2_my_reservations: 'My reservations',
    me2_my_reservations_subtitle: 'Trips you\'ve booked directly with a traveler.',
    me2_delivered_confirmed: 'delivered and confirmed',
    me2_delivered_to_confirm: 'delivered · to confirm',
    me2_view_proof: 'View proof',
    me2_i_received: 'I received it',
    me2_rate: 'Rate',
    me2_you_rated: 'You rated',
    me2_x_rated_you: '{name} rated you',
    me2_x_accepted: '{name} accepted!',
    me2_arrange_transport_details: 'You can now sort out the details of the handover.',
    me2_delivery_proof: 'Proof of delivery',
    me2_handed_to: 'Handed to:',
    me2_note_label: 'Note:',
    me2_early_reason_label: 'Early-delivery reason:',
    sj_accepted: 'Delivery accepted',
    sj_pickup: 'Parcel handed over',
    buy_toggle_title: "Buy it for me",
    buy_toggle_desc: "The traveller buys the item there. You hold a maximum budget: they are reimbursed the receipt price at delivery, and the rest comes back to you.",
    buy_budget_label: "Maximum budget for the item (up to {max} €)",
    buy_link_label: "Link or shop (optional)",
    buy_link_placeholder: "https://… or shop name",
    buy_item_budget: "Item budget (held)",
    buy_processing_fee: "Payment fee on the budget",
    buy_unused_refunded: "Whatever is not spent is refunded to you at delivery.",
    buy_badge: "To buy · budget up to {amount}",
    buy_report_title: "Declare the purchase",
    buy_report_desc: "Buy the item (budget up to {amount}), then declare the price paid with a photo of the receipt. You are reimbursed at delivery.",
    buy_report_price: "Price paid, in euros",
    buy_report_receipt: "Photo of the receipt",
    buy_report_submit: "Send",
    buy_waiting_sender: "{name} is buying the item. Your delivery code arrives as soon as the purchase is declared.",
    buy_bought: "Bought {amount}",
    buy_view_receipt: "View receipt",
    buy_reimbursed_note: "Item price reimbursed at delivery: {amount}",
    buy_err_over_budget: "The price is above the sender’s budget. Contact them before buying.",
    buy_err_generic: "The purchase could not be saved. Check the price and the photo, then try again.",
    sj_purchase: "Item bought",
    sj_purchase_done_sender: "Receipt available",
    sj_purchase_done_traveler: "Purchase declared",
    sj_voyage: 'Trip',
    sj_delivered: 'Parcel delivered',
    sj_now: 'to do',
    sj_voyage_now_sender: '{name} will carry your parcel on {date}',
    sj_voyage_now_traveler: 'You will carry {name}’s parcel on {date}',
    sj_accepted_sub_sender: '{name} accepted your request.',
    sj_accepted_sub_traveler: 'You\'re carrying for {name}.',
    sj_pickup_done_sender: 'Parcel handed to the traveler.',
    sj_pickup_done_traveler: 'You picked up the parcel.',
    sj_pickup_rem_sender_code: 'Enter the 4-digit code the traveler shows you.',
    sj_pickup_rem_sender_thirdparty: 'A third party receives it on arrival? Tell them and send them the code.',
    sj_pickup_rem_traveler: 'Show your 4-digit code to the sender to confirm the handover.',
    sj_voyage_sub: 'Departs {date}',
    sj_delivered_done: 'Parcel delivered and confirmed.',
    sj_delivered_hint_sender: 'The recipient gives the code to the traveler to confirm.',
    sj_delivered_hint_traveler: 'Enter the code the recipient gives you.',
    me2_uploaded_on: 'Uploaded on {date}',
    me2_auto_close_on: "Nothing to do if the parcel arrived: this delivery closes on its own on {date}. If something is wrong, report a problem before then.",
    me2_how_to_contact: 'How to reach them',
    me2_message: 'Message',
    me2_delivered_by: 'Delivered by {name}',
    me2_carried_by: 'Traveller: {name}',
    me2_call: 'Call',
    me2_whatsapp_not_provided: 'WhatsApp not provided',
    me2_handoff_code_title: 'Parcel handover',
    me2_handoff_code_desc: 'When you give the parcel to {name}, they show you a 4-digit code. Enter it: that confirms the handover and lets you track your parcel until delivery.',
    me2_view_code: 'Enter code',
    me2_package_handed_to: 'Package handed to {name}',
    me2_report_problem: 'Report a problem',
    me2_status_new: 'new',
    me2_status_pending: 'pending',
    me2_status_declined: 'declined',
    me2_status_expired: 'expired',
    me2_decline: 'Decline',
    me2_pay: 'Pay {amount}',
    err_session_expired: 'Your session has expired. Please sign in again, then retry.',
    err_identity_required_short: 'Verify your identity to continue.',
    err_trip_unavailable: 'This trip is no longer available.',
    err_booking_changed: 'This booking changed in the meantime. Reload the page to see where it stands.',
    err_payment_setup: 'The payment could not be prepared. Please try again in a moment; if it keeps happening, write to contact@jibly.io.',
    err_payment_failed: 'The payment did not go through. Nothing was charged. Try again or use another card.',
    err_network: 'The connection was interrupted. Check your network, then try again.',
    err_too_many_attempts: 'Too many attempts in a row. Wait a few minutes, then try again.',
    err_invalid_credentials: 'Wrong email or password.',
    err_email_not_confirmed: 'Please confirm your email address first: the link is in your inbox.',
    err_weak_password: 'This password is too easy to guess. Choose one with at least 8 characters.',
    err_same_password: 'Choose a password different from your old one.',
    err_invalid_email: 'This email address does not look valid.',
    err_account_exists: 'An account already exists with this email. Sign in or reset your password.',
    err_reset_link_expired: 'This reset link has expired. Please request a new one.',
    account_delete_active_obligation: 'You have a shipment or trip in progress. Finish or cancel it before deleting your account.',
    neg_propose_other_price: 'Propose another price',
    neg_your_price_label: 'Your price (total, Jibly fee included)',
    neg_min_hint: 'Minimum {min} · the traveller would receive {net}',
    neg_err_below_minimum: 'The minimum price is {min}.',
    neg_err_not_lower: 'Propose a price below {price}.',
    neg_err_not_higher: 'Propose a price above {price}.',
    neg_err_above_original: 'You cannot ask for more than {price}.',
    neg_err_generic: 'Couldn’t send the offer. Please try again.',
    neg_err_payment_expired: 'The sender’s card authorisation has expired. Decline the offer: they can book again.',
    neg_listed_price: 'Listed price',
    neg_keep_listed: 'Keep the listed price',
    neg_offer_note: 'Your card is authorised at this price; nothing is charged. The traveller can accept, decline or counter-offer. If they decline or counter, the authorisation is cancelled.',
    neg_offer_sent_title: 'Offer sent',
    neg_offer_sent_desc: '{name} has received your offer of {amount}. Nothing is charged unless it is accepted.',
    neg_sender_proposes: '{name} proposes a different price',
    neg_you_would_receive: 'You would receive',
    neg_sender_pays: 'The sender pays {amount} incl. Jibly fee',
    neg_instead_of: 'instead of {amount}',
    neg_accept_price: 'Accept this price',
    neg_refuse: 'Decline',
    neg_counter: 'Counter-offer',
    neg_counter_title: 'Your counter-offer',
    neg_counter_traveler_label: 'You want to receive',
    neg_counter_traveler_hint: 'Between {min} and {max} for you · the sender would pay {total}',
    neg_counter_sender_hint: 'Between {min} and {max}, Jibly fee included',
    neg_counter_once: 'Only one counter-offer: after that, the other side accepts or declines.',
    neg_send_counter: 'Send counter-offer',
    neg_waiting_traveler: 'Waiting for the traveller’s answer',
    neg_waiting_sender: 'Waiting for the sender’s answer',
    neg_traveler_counters: '{name} proposes {amount}',
    neg_your_offer_was: 'Your offer: {amount}',
    neg_last_word: 'Final offer: accept or decline.',
    neg_authorise: 'Authorise {amount}',
    neg_sender_counter_note: 'Your card will be authorised at this price; nothing is charged. The traveller can accept, decline or make one last counter-offer.',
    neg_pill_price_proposed: 'Price proposed',
    neg_pill_counter: 'Counter-offer',
    me2_cancel_failed: 'Couldn\'t cancel. Please try again.',
    me2_cancel_already_done: 'This trip has already been cancelled.',
    me2_from_price: '{amount}€',
    me2_cancel_trip: 'Cancel this trip',
    me2_cancel_trip_q: 'Cancel this trip?',
    me2_checking_bookings: 'Checking parcels…',
    me2_cancel_trip_final: 'This action is permanent. The trip will no longer be visible to senders.',
    me2_cancel_trip_planned: 'Planned for {date}',
    me2_cancel_trip_confirm: 'Yes, delete this trip',
    me2_cancel_one_counting: '1 person is counting on this trip',
    me2_cancel_n_counting: '{n} people are counting on this trip',
    me2_cancel_consequences:
      'Cancelling means their parcel is no longer being carried. We tell them straight away, refund them in full, and show them other travellers on the same route.',
    me2_cancel_why: 'Why are you cancelling?',
    me2_cancel_why_required: 'Why are you cancelling? (required)',
    me2_cancel_reason_flight: 'My flight was cancelled or moved',
    me2_cancel_reason_plans: 'I am no longer making this trip',
    me2_cancel_reason_space: 'I am travelling, but can no longer carry anything',
    me2_cancel_reason_safety: 'I am not comfortable carrying this',
    me2_cancel_reason_other: 'Another reason',
    me2_cancel_note_optional_ph: 'A word for the sender (optional)',
    me2_cancel_note_required_ph: 'Say a little more — required for “another reason”',
    me2_cancel_note_shared: 'This message is passed on to the senders as you write it.',
    me2_cancelled_title: '{name} can no longer carry your parcel',
    me2_cancelled_declined: 'Request declined by {name}',
    me2_cancelled_expired: 'Offer expired: {name}’s flight left before it was answered.',
    me2_cancelled_reason_flight_cancelled:
      'Their flight was cancelled or moved by the airline.',
    me2_cancelled_reason_plans_changed: 'They are no longer making the trip.',
    me2_cancelled_reason_no_space:
      'They are still travelling, but can no longer carry anything.',
    me2_cancelled_reason_safety_concern: 'They were not comfortable carrying it.',
    me2_cancelled_reason_other: 'The trip did not happen in the end.',
    me2_cancelled_refunded:
      '{amount} is on its way back to the card you paid with — usually 5 to 10 days depending on your bank.',
    me2_cancelled_never_charged:
      'You were never charged. The hold on your card has been released.',
    me2_cancelled_refund_pending:
      'Your {amount} refund is being processed by hand. We will confirm as soon as it is done.',
    me2_cancelled_no_payment: 'No payment had been made for this parcel.',
    me2_cancelled_alternatives: 'Other travellers on this route',
    me2_cancelled_alt_loading: 'Looking for other travellers…',
    me2_cancelled_alt_none:
      'Nobody else is listed on this route yet. New trips are posted every day.',
    me2_cancelled_find_another: 'Find another traveller',
    me2_keep_trip: 'Keep the trip',
    me2_cancelling: 'Cancelling…',
    me2_confirm_cancel: 'Confirm cancellation',
    me2_my_proposals_sent: 'My proposals sent',
    me2_my_proposals_sent_subtitle: 'Public requests you\'ve offered to help with.',
    me2_requests_received: 'Requests received',
    me2_requests_received_subtitle: 'Senders would like to entrust an item to one of your trips.',
    me2_no_pending_requests: 'No pending requests right now.',
    me2_to_deliver: 'To deliver',
    me2_history: 'History',
    me2_status_cashed_in: 'paid out',
    me2_status_delivered: 'delivered',
    me2_status_accepted: 'accepted',
    me2_accept: 'Accept',
    me2_view_request: 'View request',
    me2_accept_check_title: 'Request details',
    me2_category_unlisted:
      'Note: you didn’t tick this category for this trip. You can still accept it.',
    me2_accept_check_label: 'I confirm I have read the item description, that I will be able to inspect it before leaving, and that I can refuse without penalty if the item does not match, if it is in a container I cannot open, or if it makes me uncomfortable.',
    me2_accept_doubt: 'Your safety comes first. If you have any doubt, you can refuse or cancel the mission at any time before picking up the item.',
    me2_accept_confirm: 'Accept the request',
    me2_accept_cancel: 'Cancel',
    me2_early_deliver_title: 'Delivering early?',
    me2_early_deliver_text: 'Your flight isn\'t until {date}: are you sure you\'ve already handed over the parcel?',
    me2_early_deliver_reason_label: 'Reason for the early delivery',
    me2_early_deliver_reason_placeholder: 'e.g. I\'m travelling earlier than planned',
    me2_early_deliver_ack: 'Yes, I confirm I handed the parcel to the recipient.',
    me2_early_deliver_told_sender: 'I have told the sender about this early delivery.',
    me2_early_deliver_confirm: 'Continue',
    me2_open_conversation: 'Open conversation',
    me2_messages: 'Messages',
    me2_i_delivered: 'I delivered it',
    me2_phone_hint: 'Shared only with the person you are exchanging a parcel with, once the booking is confirmed.',
    me2_city: 'City',
    me2_country: 'Country',
    me2_saved: 'Saved',
    me2_verify_identity_title: 'Verify your identity',
    me2_mandatory: 'Required',
    me2_verify_identity_desc: 'to publish a trip or book a package. Verification is free and encrypted by Stripe.',
    me2_id_verified_label: 'ID verified',
    me2_identity_verified: 'Identity verified',
    me2_verify_start_failed: 'Couldn\'t get started',
    me2_error_retry: 'Something went wrong - please try again.',
    payout_setup_cta: 'Set up payouts',
    payout_setup_title: 'Get paid',
    payout_setup_sub: 'Add your bank details to be paid after each delivery.',
    payout_start_failed: 'Couldn\'t start payout setup',
    payout_identity_first: 'Verify your identity first.',
    payout_checking: 'Checking...',
    payout_ready_title: 'Payouts enabled',
    payout_ready_sub: 'You\'ll be paid after each confirmed delivery.',
    me2_tab_payouts: 'Payouts',
    payout_country_label: 'Country of your bank account',
    payout_country_placeholder: 'Choose a country',
    payout_country_hint: 'Payment arrives in a bank account in Europe, the UK or Switzerland. Many travellers on these routes have one even if they live elsewhere. This choice is permanent.',
    payout_manage_cta: 'Manage my bank details',
    payout_bank_label: 'Your payments go to this account:',
    payout_manage_failed: 'Couldn\'t open your payouts area',
    payout_reminder_countries: 'Payment goes to a bank account in Europe, the UK or Switzerland. If yours is elsewhere, better to know before you carry anything.',
    payout_countries_traveller: 'To receive your compensation as a traveller, all you currently need is a European bank account. We are extending payouts to more countries very soon.',
    payout_countries_sender: 'To send a parcel, you can already pay from any country, with any card, securely.',
    payout_countries_more: 'Learn more',
    payout_countries_less: 'Show less',
    payout_countries_detail: 'The countries we can transfer your compensation to today:',
    payout_reminder_body: 'Your payouts are not set up yet. Your trip is published anyway, and if you carry a parcel your money is set aside for you. It will be sent as soon as you add your bank details.',
    payout_reminder_link: 'Set up now',
    me2_verify_my_identity: 'Verify my identity',
    me2_update_failed: 'Update failed. Please contact support.',
    me2_confirm_and_pay: 'Confirm and pay',
    me2_with_traveler: 'With {name}',
    me2_back: 'Back',
    me2_my_packages: 'My packages',
    me2_publish_request: 'Post a request',
    me2_no_sends: 'No shipments yet. Post your first request.',
    me2_bucket_todo: 'To do',
    me2_bucket_in_progress: 'In progress',
    me2_bucket_searching: 'Searching',
    me2_bucket_delivered: 'Delivered',
    me2_bucket_cancelled: 'Cancelled',
    me2_select_send: 'Select a shipment to see its details.',
    me2_sub_proposes: '{name} is offering',
    me2_sub_delivered_by: 'Delivered by {name}',
    me2_sub_to_confirm: 'to confirm',
    me2_sub_in_transit: 'in transit',
    me2_sub_waiting_for: 'Waiting for {name}',
    me2_sub_cancelled: 'Cancelled',
    me2_before_date: 'By {date}',
    me2_withdraw_q: 'Delete this parcel?',
    me2_withdraw_why: 'Why are you taking it down?',
    me2_withdraw_reason_other_way: 'I sent it another way',
    me2_withdraw_reason_not_needed: 'I no longer need it sent',
    me2_withdraw_reason_plans: 'My plans changed (dates, destination)',
    me2_withdraw_reason_nobody: 'Nobody offered to carry it',
    me2_withdraw_reason_other: 'Another reason',
    me2_withdraw_note_optional_ph: 'A word more (optional)',
    me2_withdraw_note_required_ph: 'Say a little more — required for “another reason”',
    me2_withdraw_keep: 'Keep the parcel',
    me2_withdraw_confirm: 'Yes, delete it',
    me2_withdraw_failed: 'Could not delete it. Please try again.',
    me2_withdraw_blocked: 'A traveller has offered to carry this parcel. Decline their offer first — they are waiting on you, and they will be told. You can delete the parcel after that.',
    me2_description: 'Description',
    me2_searching_traveler_title: 'You\'re looking for a traveler.',
    me2_searching_traveler_text: 'We\'ll let you know as soon as someone accepts your package.',
    me2_my_trips: 'My trips',
    me2_publish_trip: 'Post a trip',
    me2_no_trips: 'No trips planned. Post your next flight to offer your services.',
    me2_past_trips: 'Past trips',
    me2_cancelled_trips: 'Cancelled trips',
    me2_select_trip: 'Select a trip to see its details.',
    me2_packages_unit: 'packages',
    me2_flight: 'Flight {number}',
    me2_departure: 'Departure',
    me2_packages_unit_caps: 'Packages',
    me2_earnings_on_flight: 'earned on this flight',
    me2_no_packages_on_flight: 'No packages on this flight yet.',
    me2_earnings_none_yet: 'No parcel confirmed yet',
    me2_find_packages_on_route: 'Find packages along my route',
    me2_pill_new_request: 'New request',
    me2_pill_delivery_confirmed: 'Delivery confirmed',
    me2_pill_delivered_give_code: 'Delivered · ask for the code',
    me2_pill_picked_up_to_deliver: 'Picked up · to deliver',
    me2_pill_payment_held_to_pickup: 'Payment held · to pick up',
    me2_pill_to_deliver: 'To deliver',
    me2_i_picked_up: 'Show my code',
    me2_traveler_handoff_desc: 'When {name} hands you the parcel, check it, then show them your 4-digit code: that confirms the handover and lets them track their parcel until delivery.',
    me2_view_delivery_code: 'View delivery code',
    me2_delivery_code_desc: 'On arrival, give this code to {name} (or send it to whoever receives it): that confirms the delivery.',
    me2_confirm_delivery: 'Confirm delivery',
    me2_history_empty: 'Your history is empty. Accept your first mission to get started.',
    me2_history_missions: 'Missions delivered or declined',
    me2_history_sends: 'Completed shipments',
    me2_history_proposals: 'Completed proposals',
    me2_history_cancelled_trips: 'Cancelled trips',
    me2_cancelled_label: 'Cancelled',

    // Pickup / proof modals
    pickup_close: 'Close',
    pickup_show_title_delivery: 'Package delivery',
    pickup_show_title_pickup: 'Package handover',
    pickup_show_body_delivery: 'Give this code to the traveler at drop-off: they enter it to record the delivery. Only give it once the parcel is in hand. If a relative receives on your behalf, share it with them.',
    pickup_show_body_pickup: 'Give this code to {name} when they hand you the parcel. They\'ll enter it in their app to confirm the handover.',
    pickup_show_code_label_delivery: 'Delivery code',
    pickup_show_code_label_pickup: 'Handover code',
    pickup_show_copied: 'Code copied',
    pickup_show_copy: 'Copy code',
    pickup_show_warning_delivery: '🔒 Only share this code with the person receiving the parcel, at delivery time.',
    pickup_show_warning_pickup: '🔒 Only share this code at the moment of the in-person handover.',
    inspect_title: 'Before you show the code',
    inspect_confirm: 'I confirm',
    inspect_refuse_hint: 'Not sure? Do not show the code and refuse the parcel — you are never obliged to carry anything.',
    inspect_record_failed: 'Could not record your confirmation. Try again — the code appears straight after.',
    me2_certify_to_pay: 'Tick the declaration above to continue to payment.',
    pickup_enter_title_delivery: 'Confirm delivery',
    pickup_enter_title_pickup: 'Confirm handover',
    pickup_enter_err_too_many: 'Too many attempts. Please try again in a few minutes.',
    pickup_enter_err_invalid_delivery: 'Incorrect code. Please check with the traveler.',
    pickup_enter_err_invalid_pickup: 'Incorrect code. Please check with the sender.',
    pickup_enter_err_already_delivery: 'Receipt has already been confirmed.',
    pickup_enter_err_already_pickup: 'The handover has already been confirmed.',
    pickup_enter_err_not_traveler: 'You\'re not authorized to confirm this handover.',
    pickup_enter_err_not_sender: 'You\'re not authorized to confirm this handover.',
    pickup_enter_err_no_proof: 'No proof of delivery has been submitted yet.',
    pickup_enter_err_generic: 'Something went wrong. Please try again.',
    pickup_enter_err_unexpected: 'Unexpected error',
    pickup_enter_body_delivery: 'Ask {name} (or whoever receives the parcel) for their code, then enter it below to confirm delivery.',
    pickup_enter_body_pickup: 'Ask {name} for the code shown in their app, then enter it below to confirm the handover.',
    pickup_enter_verifying: 'Verifying…',
    pickup_enter_auto_validate: 'The code validates automatically',
    pickup_enter_footer_delivery: 'By confirming delivery, the payment is released to you. This action is final.',
    pickup_enter_footer_pickup: 'By confirming, you certify that you handed this parcel to the traveler in person.',
    pickup_enter_footer_pickup_article: '(art. 314-1 of the French Penal Code)',
    pickup_proof_err_photo_too_large: 'This photo is too heavy to upload. Please try a lighter image.',
    pickup_proof_err_no_photo: 'Please add a photo of the handover',
    pickup_proof_err_no_name: 'Please enter the name of the person who received the package',
    pickup_proof_err_upload_failed: 'Upload failed',
    pickup_proof_err_generic: 'Something went wrong',
    pickup_proof_eyebrow: 'Proof of delivery',
    pickup_proof_title: 'I delivered the package',
    pickup_proof_intro: 'A photo + the recipient\'s name is all it takes. It\'s your safeguard if anything goes wrong.',
    pickup_proof_photo_label: 'Handover photo',
    pickup_proof_preview_alt: 'Preview',
    pickup_proof_remove_photo: 'Remove photo',
    pickup_proof_photo_cta: 'Take / choose a photo',
    pickup_proof_receiver_label: 'Name of the person who received it',
    pickup_proof_receiver_placeholder: 'e.g. Mohammed (the father)',
    pickup_proof_receiver_hint: 'This name will be compared with the one provided by the sender.',
    pickup_proof_note_label: 'Note (optional)',
    pickup_proof_note_placeholder: 'e.g. Handed over at Casablanca airport',
    pickup_proof_cancel: 'Cancel',
    pickup_proof_submitting: 'Uploading…',
    pickup_proof_submit: 'Confirm delivery',

    // Review / dispute / respond modals
    rev_close: 'Close',
    rev_cancel: 'Cancel',
    rev_sending: 'Sending…',
    rev_review_eyebrow: 'Your review',
    rev_review_title: 'Rate {name}',
    rev_review_subtitle_traveler: 'How did the delivery go?',
    rev_review_subtitle_sender: 'How did the shipment go?',
    rev_review_placeholder_traveler: 'Friendly, on time, careful… (optional)',
    rev_review_placeholder_sender: 'Clear, reliable, easygoing… (optional)',
    rev_rating_1: 'Very disappointing',
    rev_rating_2: 'Not great',
    rev_rating_3: 'Okay',
    rev_rating_4: 'Very good',
    rev_rating_5: 'Perfect',
    rev_select_rating: 'Pick a rating',
    rev_stars_singular: '{count} star',
    rev_stars_plural: '{count} stars',
    rev_comment_label: 'Your comment (optional)',
    rev_submit_review: 'Submit my rating',
    rev_err_already_reviewed: 'You\'ve already rated this shipment.',
    rev_err_cannot_review_yet: 'You can\'t rate this shipment yet.',
    rev_err_save_failed: 'Couldn\'t save. Please try again.',
    rev_dispute_title: 'Report a problem',
    rev_dispute_intro_before: 'This reports a problem involving',
    rev_dispute_intro_after: '. Our team can review your report and step in where needed.',
    rev_dispute_cat_not_delivered: 'Package not delivered',
    rev_dispute_cat_not_delivered_desc: 'The traveler didn\'t deliver my package',
    rev_dispute_cat_damaged: 'Damaged package',
    rev_dispute_cat_damaged_desc: 'The package arrived damaged',
    rev_dispute_cat_wrong_item: 'Wrong item',
    rev_dispute_cat_wrong_item_desc: 'The item delivered isn\'t mine',
    rev_dispute_cat_late: 'Very late',
    rev_dispute_cat_late_desc: 'The delivery is well past the deadline',
    rev_dispute_cat_other: 'Other problem',
    rev_dispute_cat_other_desc: 'I want to describe another problem',
    rev_dispute_cat_mismatch: 'The package doesn\'t match',
    rev_dispute_cat_mismatch_desc: 'The item doesn\'t match the description',
    rev_dispute_cat_no_confirm: 'The recipient won\'t confirm',
    rev_dispute_cat_no_confirm_desc: 'I delivered it but receipt isn\'t confirmed',
    rev_dispute_cat_no_show: 'Nobody turned up',
    rev_dispute_cat_no_show_desc: 'The other party didn\'t come to the meeting',
    rev_dispute_cat_refused: 'Refused at handover',
    rev_dispute_cat_refused_desc: 'The traveller wouldn\'t take it',
    rev_dispute_cat_disruption: 'Travel disrupted',
    rev_dispute_cat_disruption_desc: 'Cancelled flight, delay or customs problem',
    me2_bcancel_link: 'Cancel this booking',
    me2_bcancel_title: 'Cancel this booking',
    me2_bcancel_intro:
      'The traveller agreed to carry this parcel and has planned around it. Tell them why you are stopping — they will see it.',
    me2_bcancel_reason_not_needed: 'I no longer need it sent',
    me2_bcancel_reason_another_way: 'I have sent it another way',
    me2_bcancel_reason_handover: 'I cannot be there for the handover',
    me2_bcancel_reason_unresponsive: 'The traveller stopped replying',
    me2_bcancel_reason_not_agreed: 'We never managed to agree a meeting',
    me2_bcancel_reason_other: 'Another reason',
    me2_bcancel_note_label: 'Tell them more (required for "Another reason")',
    me2_bcancel_note_ph: 'What the traveller should know…',
    me2_bcancel_money_captured:
      'Your payment has already been taken and is not refunded automatically. We review each cancellation: what comes back depends on when you cancelled and what the traveller had already done. We will be in touch.',
    me2_bcancel_money_hold:
      'Nothing has been charged yet — the hold on your card is released straight away.',
    me2_bcancel_listing_down:
      'Your listing comes down at the same time. Post it again whenever you like.',
    me2_bcancel_submit: 'Cancel the booking',
    me2_bcancel_keep: 'Keep the booking',
    me2_bcancel_err_reason: 'Choose a reason',
    me2_bcancel_err_note: 'Say a little more',
    me2_bcancel_err_handed:
      'The traveller already has the parcel — this is no longer a cancellation. Report a problem instead.',
    me2_bcancel_err_failed: 'Could not cancel. Please try again.',
    send_size_label: 'Parcel size',
    send_size_hint: 'Travellers pick from the same scale — 1.5 kg is the most Jibly carries.',
    send_value_label: 'Declared value',
    send_value_hint: 'Indicative only.',
    send_value_ph: 'e.g. 80',
    send_err_size: 'Choose a size',
    send_err_value: 'Enter a value between €1 and €500',
    rev_dispute_desc_label: 'Detailed description',
    rev_dispute_desc_placeholder: 'Describe what happened, the dates, the exchanges, and anything that can help us decide…',
    rev_dispute_submit: 'Submit report',
    rev_dispute_abuse_warning: 'Abusive reports may lead to the suspension of your own account.',
    rev_dispute_err_no_category: 'Please select a category',
    rev_dispute_err_short_desc: 'Describe the problem in a few words (10 characters minimum)',
    rev_dispute_err_submit_failed: 'Couldn\'t submit the report',
    rev_respond_sender_fallback: 'The sender',
    rev_respond_err_failed: 'Proposal failed. Please try again.',
    rev_respond_eyebrow: 'Offer my help',
    rev_respond_sender_role: 'Sender',
    rev_respond_category: 'Category',
    rev_respond_before_date: 'By',
    rev_respond_which_flight: 'Which flight will you carry it on?',
    rev_respond_loading_flights: 'Loading your flights…',
    rev_respond_new_flight: 'New flight',
    rev_respond_flight_date: 'Flight date',
    rev_respond_flight_saved_note: 'Your flight will be saved and shown in "My trips".',
    date_pick: "Pick a date",
    date_prev_month: "Previous month",
    date_next_month: "Next month",
    rev_respond_publish_label: "Also publish this trip for other senders",
    rev_respond_publish_hint: "Everyone will see it, at the price you set.",
    rev_respond_publish_price: "Your price per parcel",
    rev_respond_publish_price_min: "Minimum €{min}",
    rev_respond_if_accepted: 'If the sender accepts',
    rev_respond_you_receive: 'You\'ll receive',
    rev_respond_jibly_protection: 'Jibly service fee',
    rev_respond_message_label: 'Message to the sender (optional)',
    rev_respond_message_placeholder: 'E.g. I can come pick up the item at your address.',
    rev_respond_reassurance: 'No card is required at this stage. If they accept, you\'ll be notified.',
    rev_respond_submit: 'Send my proposal',

    // Secondary pages
    sec_back_to_space: 'Back to my space',
    sec_login: 'Log in',
    sec_loading: 'Loading…',
    sec_load_more: 'Load more',
    sec_load_error: 'Failed to load',
    sec_user_fallback: 'User',
    sec_notif_title: 'Notifications',
    sec_notif_subtitle: 'Everything happening with your parcels and trips.',
    sec_notif_mark_all_read: 'Mark all as read',
    sec_notif_empty_title: 'No notifications',
    sec_notif_empty_body: 'When someone accepts your parcel or offers a trip, you\'ll be notified here.',
    sec_msg_title: 'Messages',
    sec_msg_subtitle: 'Your conversations with travelers and senders.',
    sec_msg_login_prompt: 'Log in to see your messages.',
    sec_msg_empty_title: 'No messages',
    sec_msg_empty_body: 'Your conversations will appear here as soon as a trip is confirmed.',
    sec_msg_you_prefix: 'You: {body}',
    sec_msg_no_message: 'No messages yet',
    sec_hist_title: 'History',
    sec_hist_subtitle: 'Your completed or cancelled trips and shipments.',
    sec_hist_login_prompt: 'Log in to see your history.',
    sec_hist_tab_transports: 'Trips',
    sec_hist_tab_envois: 'Shipments',
    sec_hist_empty_title: 'Nothing in your history',
    sec_hist_empty_transports: 'Your completed trips will appear here.',
    sec_hist_empty_envois: 'Your completed shipments will appear here.',
    sec_hist_status_cancelled_trip: '✕ cancelled',
    sec_hist_status_declined: '✕ declined',
    sec_hist_status_delivered: '📸 delivered',
    sec_hist_status_confirmed: '✓ confirmed',
    sec_hist_view_proof: 'View proof',
    sec_wallet_title: 'My wallet',
    sec_wallet_subtitle: 'Your traveler earnings, at a glance.',
    sec_wallet_available: 'Available',
    sec_wallet_balance_label: 'Available balance',
    sec_wallet_tx_count_singular: '{count} transaction collected',
    sec_wallet_tx_count_plural: '{count} transactions collected',
    sec_wallet_withdraw: 'Withdraw my earnings',
    sec_wallet_coming_soon: 'Coming soon',
    sec_wallet_account_holder: 'Account holder',
    sec_wallet_account_holder_placeholder: 'First name Last name',
    sec_wallet_withdraw_note_before: 'Bank withdrawals are coming soon. In the meantime, reach out to us at',
    sec_wallet_withdraw_note_after: 'to receive your earnings.',
    sec_wallet_pending: 'Unconfirmed bookings',
    sec_wallet_no_pending: 'No pending payments.',
    sec_wallet_to_receive: 'Amount involved',
    sec_wallet_history: 'History',
    sec_wallet_empty_title: 'Your wallet is empty',
    sec_wallet_empty_body: 'Post a trip or respond to a delivery request to start earning.',
    sec_wallet_publish_trip: 'Post a trip',
    sec_wallet_sender_fallback: 'Sender',
    sec_wallet_status_captured: 'Collected',
    sec_wallet_status_pending: 'Pending',
    sec_wallet_status_cancelled: 'Cancelled',
  },
  es,
  de,
  nl,
  it,
  pt,
  ar,
};
