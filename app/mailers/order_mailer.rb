class OrderMailer < ApplicationMailer
  def received(order)
    @order = order
    mail to: order.email, subject: "Watermarket Order Confirmation"
  end

  def shipped(order)
    @order = order
    mail to: order.email, subject: "Watermarket Order Shipped"
  end
end
