import { Link } from 'react-router-dom'

const Terms = () => {
  return (
    <div className="min-h-screen py-12">
      <div className="container max-w-4xl">
        <div className="card p-8">
          <h1 className="text-3xl font-bold mb-6">Terms of Service</h1>
          <p className="text-gray-600 dark:text-gray-400 mb-8">
            Last updated: December 2024
          </p>

          <div className="prose prose-gray dark:prose-invert max-w-none">
            <h2>1. Acceptance of Terms</h2>
            <p>
              By accessing and using FastFood's website and services, you agree to be bound by these 
              Terms of Service. If you do not agree with any part of these terms, please do not use our services.
            </p>

            <h2>2. Use of Services</h2>
            <p>
              You may use our services to order food for delivery or pickup. You agree to provide accurate 
              and complete information when placing orders and to update your information as necessary.
            </p>

            <h2>3. Ordering and Payment</h2>
            <p>
              All orders are subject to acceptance and availability. We reserve the right to refuse or 
              cancel any order. Payment must be made at the time of ordering using one of our accepted 
              payment methods.
            </p>

            <h2>4. Delivery</h2>
            <p>
              Delivery times are estimates and may vary based on traffic, weather, and other factors. 
              We are not responsible for delays beyond our control. Delivery fees may apply.
            </p>

            <h2>5. Returns and Refunds</h2>
            <p>
              If you are not satisfied with your order, please contact us within 2 hours of delivery. 
              We will review your concern and may offer a replacement or refund at our discretion.
            </p>

            <h2>6. User Accounts</h2>
            <p>
              You are responsible for maintaining the confidentiality of your account information and 
              for all activities that occur under your account. You agree to notify us immediately of 
              any unauthorized use of your account.
            </p>

            <h2>7. Intellectual Property</h2>
            <p>
              All content on our website, including text, graphics, logos, and images, is the property 
              of FastFood and is protected by copyright and other intellectual property laws.
            </p>

            <h2>8. Limitation of Liability</h2>
            <p>
              FastFood shall not be liable for any indirect, incidental, special, or consequential 
              damages arising from the use of our services or products.
            </p>

            <h2>9. Changes to Terms</h2>
            <p>
              We may modify these terms at any time. Changes will be effective immediately upon posting 
              on this website. Your continued use of our services constitutes acceptance of the modified terms.
            </p>

            <h2>10. Contact Information</h2>
            <p>
              For questions about these terms, please contact us at{' '}
              <a href="mailto:legal@fastfood.com" className="text-primary-500 hover:text-primary-600">
                legal@fastfood.com
              </a>
              {' '}or call +1 (555) 123-4567.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Terms