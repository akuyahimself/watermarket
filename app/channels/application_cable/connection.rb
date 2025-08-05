# app/channels/application_cable/connection.rb
module ApplicationCable
  class Connection < ActionCable::Connection::Base
    identified_by :current_user

    def connect
      self.current_user = find_verified_user
      logger.info "✅ ActionCable connected for user: #{current_user.id} (#{current_user.name})"
    end

    private

    def find_verified_user
      logger.info "🔍 Trying to find verified user..."

      if user_id = cookies.encrypted[:user_id]
        logger.info "🍪 Found user_id in cookie: #{user_id}"
        user = User.find_by(id: user_id)
        if user
          logger.info "✅ Found user via cookie: #{user.name}"
          return user
        else
          logger.info "❌ User not found with cookie ID"
        end
      else
        logger.info "❌ No user_id in cookies"
      end

      if warden = request.env["warden"]
        logger.info "🛡️  Found warden"
        user = warden.user
        if user
          logger.info "✅ Found user via warden: #{user.name}"
          return user
        else
          logger.info "❌ No user in warden"
        end
      else
        logger.info "❌ No warden found"
      end

      if user_key = request.session["warden.user.user.key"]
        logger.info "🔑 Found user key in session: #{user_key}"
        user_id = user_key.first.first if user_key.is_a?(Array)
        user = User.find_by(id: user_id) if user_id
        if user
          logger.info "✅ Found user via session: #{user.name}"
          return user
        else
          logger.info "❌ User not found with session ID"
        end
      else
        logger.info "❌ No user key in session"
      end

      logger.info "🚫 Rejecting connection - no user found"
      reject_unauthorized_connection
    end
  end
end
