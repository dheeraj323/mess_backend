users_table 
-----
{user_id (primary key )
name (NOT NULL)
roll_number(unique)
auth_user_id (UNIQUE and not null)
email
phone_number
photo_url
hostel
room
role (admin,staff,studetnt)(role DEFAULT 'student')
status
created_at
updated_at}

meal_settings_table
{-------------
meal_id(primary key)
meal_type
meal_date
price
booking_start_at
booking_end_at
meal_start_at
meal_end_at
created_at
updated_at
}


payement_table
{
--------
payment_id(primary key)
user_id(foreign key from users_table)
meal_id(foreign key from meal_settings_table)
amount
payment_method
payment_status
gateway_order_id UNIQUE
gateway_payment_id
payment_date
created_at
updated_at
}

meal_booking_table

{
  meal_booking_id
  user_id (foreign key from users_table)
  meal_id (foreign key from meal_settings_table)
  payment_id(foreign key from payement_table)
  active_meal_date (date for which this meal booking is active)
  token_qr
  token_hash
  token_status (used,unused,expired)
  used_at
  created_at
  updated_at
}

audit_log_table
{audit_log_id PK
actor_user_id FK
action
booking_id FK NULL
created_at
ip_address NULL
metadata NULL}