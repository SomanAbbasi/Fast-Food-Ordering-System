import { Link } from 'react-router-dom'

const Privacy = () => {
  return (
    <div className="min-h-screen py-12">
      <div className="container max-w-4xl">
        <div className="card p-8">
          <h1 className="text-3xl font-bold mb-6">Privacy Policy</h1>
          <p className="text-gray-600 dark:text-gray-400 mb-8">
            Last updated: December 2024
          </p>

          <div className="prose prose-gray dark:prose-invert max-w-none">
            <h2>1. Information We Collect</h2>
            <p>
              We collect information you provide directly to us, such as when you create an account, 
              place an order, or contact us. This may include your name, email address, phone number, 
              delivery address, and payment information.
            </p>

            <h2>2. How We Use Your Information</h2>
            <p>
              We use the information we collect to process your orders, communicate with you about 
              your orders, improve our services, and send you promotional offers if you opt-in.
            </p>

            <h2>3. Information Sharing</h2>
            <p>
              We do not sell your personal information. We may share your information with service 
              providers who help us fulfill orders, process payments, and provide customer support.
            </p>

            <h2>4. Data Security</h2>
            <p>
              We implement appropriate technical and organizational measures to protect your personal 
              information against unauthorized access, alteration, disclosure, or destruction.
            </p>

            <h2>5. Your Rights</h2>
            <p>
              You have the right to access, update, or delete your personal information. You can 
              do this through your account settings or by contacting us directly.
            </p>

            <h2>6. Cookies</h2>
            <p>
              We use cookies to improve your browsing experience, analyze site traffic, and 
              personalize content. You can manage your cookie preferences through your browser settings.
            </p>

            <h2>7. Changes to This Policy</h2>
            <p>
              We may update this privacy policy from time to time. We will notify you of any changes 
              by posting the new policy on this page and updating the "Last updated" date.
            </p>

            <h2>8. Contact Us</h2>
            <p>
              If you have questions about this privacy policy, please contact us at{' '}
              <a href="mailto:privacy@fastfood.com" className="text-primary-500 hover:text-primary-600">
                privacy@fastfood.com
              </a>
              {' '}or call us at +1 (555) 123-4567.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Privacy