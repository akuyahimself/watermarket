class ChargeOrderJob < ApplicationJob
  queue_as :default

  def perform(order, pay_type_params)
    puts "Processing payment for order #{order.id} with params: #{pay_type_params.inspect}"
  end
end
