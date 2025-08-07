module ApplicationHelper
  def product_in_cart?(product, cart)
    return false unless cart
    cart.line_items.exists?(product: product)
  end

  def unread_count_badge(count)
    return unless count > 0

    content_tag :span, count,
                class: "inline-flex items-center justify-center h-5 w-5 rounded-full bg-red-500 text-xs font-medium text-white animate-pulse"
  end

  def conversation_last_message_preview(conversation)
    return "No messages yet" unless conversation.last_message

    message = conversation.last_message
    preview = truncate(message.content, length: 50)
    prefix = message.admin_message? ? "Support: " : "#{message.user.name}: "

    "#{prefix}#{preview}"
  end

  def time_ago_in_words_short(time)
    return "" unless time

    distance = Time.current - time

    case distance
    when 0..59
      "#{distance.to_i}s"
    when 60..3599
      "#{(distance / 60).to_i}m"
    when 3600..86399
      "#{(distance / 3600).to_i}h"
    else
      "#{(distance / 86400).to_i}d"
    end
  end

  def message_time_format(time)
    if time.today?
      time.strftime("%H:%M")
    elsif time > 6.days.ago
      time.strftime("%a %H:%M")
    else
      time.strftime("%d/%m %H:%M")
    end
  end

  def total_admin_unread_messages
    SupportConversation.with_messages.active.sum(:admin_unread_count)
  end

  def pending_orders_count
    base_orders = if current_user&.admin?
                    Order.all
    elsif current_user
                    Order.where(user_id: current_user.id)
                         .or(Order.where(email: current_user.email, user_id: nil))
    else
                    Order.where(session_id: session.id.to_s)
    end
    base_orders.where(status: 0).count
  end
end
