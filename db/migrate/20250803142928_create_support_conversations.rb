class CreateSupportConversations < ActiveRecord::Migration[7.0]
  def change
    create_table :support_conversations do |t|
      t.references :user, null: false, foreign_key: true
      t.datetime :last_message_at
      t.integer :admin_unread_count, default: 0
      t.integer :user_unread_count, default: 0

      t.timestamps
    end

    unless index_exists?(:support_conversations, :user_id, name: "index_support_conversations_on_user_id")
      add_index :support_conversations, :user_id, unique: true
    end
    unless index_exists?(:support_conversations, :last_message_at, name: "index_support_conversations_on_last_message_at")
      add_index :support_conversations, :last_message_at
    end
  end
end
