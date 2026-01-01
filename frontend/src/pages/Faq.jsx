import { useState } from 'react'
import { ChevronDown, ChevronUp } from 'lucide-react'

const Faq = () => {
  const [openFaq, setOpenFaq] = useState(null)

  const faqs = [
    {
      category: 'Ordering',
      questions: [
        {
          question: 'How do I place an order?',
          answer: 'You can place an order through our website or mobile app. Simply browse our menu, add items to your cart, and proceed to checkout. You can pay online or choose cash on delivery.'
        },
        {
          question: 'Can I modify my order after placing it?',
          answer: 'You can modify your order within 5 minutes of placing it. After that, the order goes to our kitchen and cannot be changed. Please contact our customer service immediately if you need to make changes.'
        },
        {
          question: 'What payment methods do you accept?',
          answer: 'We accept credit/debit cards, digital wallets, and cash on delivery. All online payments are processed securely through our payment gateway.'
        }
      ]
    },
    {
      category: 'Delivery',
      questions: [
        {
          question: 'What are your delivery hours?',
          answer: 'We deliver from 10:00 AM to 11:00 PM every day, including weekends and holidays.'
        },
        {
          question: 'How long does delivery take?',
          answer: 'Average delivery time is 25-35 minutes depending on your location and current order volume. You can track your order in real-time through our app or website.'
        },
        {
          question: 'Is there a delivery fee?',
          answer: 'We offer free delivery on orders over Rs 25. For orders below Rs 25, there is a small delivery fee of Rs 3.99.'
        },
        {
          question: 'Do you deliver to my area?',
          answer: 'We deliver to most areas within a 5-mile radius of our restaurants. Enter your address on our website or app to check if we deliver to your location.'
        }
      ]
    },
    {
      category: 'Food & Menu',
      questions: [
        {
          question: 'Do you have vegetarian options?',
          answer: 'Yes! We have many vegetarian items including veggie burgers, salads, sides, and more. Look for the green "Veg" badge on our menu items.'
        },
        {
          question: 'Can I customize my order?',
          answer: 'Yes, many of our items can be customized. You can add or remove ingredients, choose different sauces, and make special requests in the order notes.'
        },
        {
          question: 'Are your ingredients fresh?',
          answer: 'Absolutely! We source fresh ingredients daily and prepare all our food to order. Quality and freshness are our top priorities.'
        },
        {
          question: 'Do you have gluten-free options?',
          answer: 'We have several gluten-free options available. Please check the menu descriptions or contact us for specific dietary requirements.'
        }
      ]
    },
    {
      category: 'Account & Support',
      questions: [
        {
          question: 'How do I create an account?',
          answer: 'Click the "Sign Up" button on our website or app, fill in your details, and you\'re ready to order! Having an account saves your preferences and order history.'
        },
        {
          question: 'How can I track my order?',
          answer: 'Once you place an order, you can track its status in real-time through our website or app. You\'ll receive updates at each stage of preparation and delivery.'
        },
        {
          question: 'What if there\'s an issue with my order?',
          answer: 'If there\'s any issue with your order, please contact our customer service immediately through the app, website, or by calling our support number. We\'ll make it right!'
        },
        {
          question: 'Do you have a loyalty program?',
          answer: 'Yes! Our loyalty program rewards you with points for every order. Points can be redeemed for discounts and free items. Sign up is free and automatic with your first order.'
        }
      ]
    }
  ]

  const toggleFaq = (index) => {
    setOpenFaq(openFaq === index ? null : index)
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <section className="section bg-gray-50 dark:bg-gray-800">
        <div className="container">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Frequently Asked <span className="gradient-text">Questions</span>
            </h1>
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Find answers to common questions about ordering, delivery, and our services.
            </p>
          </div>
        </div>
      </section>

      <div className="container py-12">
        <div className="max-w-4xl mx-auto">
          {faqs.map((category, categoryIndex) => (
            <div key={categoryIndex} className="mb-12">
              <h2 className="text-2xl font-bold mb-6">{category.category}</h2>
              <div className="space-y-4">
                {category.questions.map((faq, faqIndex) => {
                  const globalIndex = `${categoryIndex}-${faqIndex}`
                  const isOpen = openFaq === globalIndex
                  
                  return (
                    <div key={faqIndex} className="card">
                      <button
                        onClick={() => toggleFaq(globalIndex)}
                        className="w-full flex items-center justify-between p-6 text-left hover:bg-gray-50 dark:hover:bg-gray-700 rounded-xl transition-colors"
                      >
                        <h3 className="font-semibold text-gray-900 dark:text-white pr-4">
                          {faq.question}
                        </h3>
                        {isOpen ? (
                          <ChevronUp className="w-5 h-5 text-gray-500 flex-shrink-0" />
                        ) : (
                          <ChevronDown className="w-5 h-5 text-gray-500 flex-shrink-0" />
                        )}
                      </button>
                      
                      {isOpen && (
                        <div className="px-6 pb-6">
                          <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                              {faq.answer}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Contact CTA */}
        <div className="max-w-2xl mx-auto text-center mt-16">
          <h2 className="text-2xl font-bold mb-4">Still have questions?</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Our customer service team is here to help. Contact us directly for personalized assistance.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="tel:+15551234567" className="btn-primary">
              Call Us
            </a>
            <a href="mailto:info@fastfood.com" className="btn-outline">
              Email Us
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Faq