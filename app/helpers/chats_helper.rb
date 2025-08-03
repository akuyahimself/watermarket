# module ChatsHelper
#   def unread_count_badge(count)
#     return unless count > 0

#     content_tag :span, count,
#                 class: "inline-flex items-center justify-center h-5 w-5 rounded-full bg-red-500 text-xs font-medium text-white animate-pulse"
#   end

#   def chat_last_message_preview(chat)
#     return "No messages yet" unless chat.last_message

#     message = chat.last_message
#     preview = truncate(message.content, length: 50)
#     prefix = message.admin_message? ? "Support: " : "#{message.user.name}: "

#     "#{prefix}#{preview}"
#   end

#   def time_ago_in_words_short(time)
#     return "" unless time

#     distance = Time.current - time

#     case distance
#     when 0..59
#       "#{distance.to_i}s"
#     when 60..3599
#       "#{(distance / 60).to_i}m"
#     when 3600..86399
#       "#{(distance / 3600).to_i}h"
#     else
#       "#{(distance / 86400).to_i}d"
#     end
#   end

#   def message_time_format(time)
#     if time.today?
#       time.strftime("%H:%M")
#     elsif time > 6.days.ago
#       time.strftime("%a %H:%M")
#     else
#       time.strftime("%d/%m %H:%M")
#     end
#   end
# end
