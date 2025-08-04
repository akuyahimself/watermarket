class CreateSupportMessages < ActiveRecord::Migration[7.0]
  def change
    create_table :support_messages do |t|
      t.references :support_conversation, null: false, foreign_key: true
      t.references :user, null: false, foreign_key: true
      t.text :content, null: false
      t.boolean :is_from_admin, default: false
      t.boolean :read_by_admin, default: false
      t.boolean :read_by_user, default: false

      t.timestamps
    end

    unless index_exists?(:support_messages, [ :support_conversation_id, :created_at ], name: "index_support_messages_on_support_conversation_id_and_created_at")
      add_index :support_messages, [ :support_conversation_id, :created_at ]
    end
  end
end
