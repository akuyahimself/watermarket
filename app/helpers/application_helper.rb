module ApplicationHelper
  def product_in_cart?(product, cart)
    return false unless cart
    cart.line_items.exists?(product: product)
  end
end
