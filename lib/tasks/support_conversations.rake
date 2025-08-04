# lib/tasks/support_conversations.rake
namespace :support_conversations do
  desc "Clean up old conversations without messages in 48 hours"
  task cleanup: :environment do
    puts "Starting cleanup of old support conversations..."

    old_conversations = SupportConversation.where("last_message_at < ?", 48.hours.ago)
    count = old_conversations.count

    old_conversations.destroy_all

    puts "Cleaned up #{count} old support conversations"
  end
end
