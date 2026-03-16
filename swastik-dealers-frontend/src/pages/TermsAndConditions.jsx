import './termsAndConditions.css';
import { useAppSelector } from '../store/hooks';
import { selectUserRole } from '../store/slices/authSlice';

function TermsAndConditions() {
  const userRole = useAppSelector(selectUserRole);
  const isVisitorOrAgent = userRole === 'visitor' || userRole === 'agent';

  return (
    <div className="terms-container">
      <div className="terms-header">
        <h1>Terms and Conditions</h1>
        <p className="subtitle">
          {isVisitorOrAgent
            ? 'Terms for Visitors & Agents — browsing and listing discovery only; payment options are not available for your role.'
            : 'Please read these terms carefully before using our services'}
        </p>
      </div>

      <div className="terms-content">
        {/* Important Disclaimer */}
        <section className="disclaimer-section">
          <div className="disclaimer-box">
            <h2>⚠️ Important Disclaimer</h2>
            <p className="disclaimer-text">
              <strong>Swastik acts solely as a real estate broker/intermediary.</strong> We facilitate 
              connections between property buyers and sellers. We do not own, sell, or purchase properties 
              ourselves. All transactions are between the buyer and seller directly.
            </p>
          </div>
        </section>

        {/* General Terms */}
        <section className="terms-section">
          <h2>1. General Terms</h2>
          <div className="terms-list">
            <div className="term-item">
              <h3>1.1 Acceptance of Terms</h3>
              <p>
                By accessing and using Swastik's platform, you agree to be bound by these Terms and Conditions. 
                If you do not agree with any part of these terms, you must not use our services.
              </p>
            </div>
            <div className="term-item">
              <h3>1.2 Brokerage Services</h3>
              <p>
                Swastik provides brokerage services only. We act as an intermediary between property buyers 
                and sellers. We facilitate introductions, provide property listings, and assist with 
                documentation, but we are not a party to any sale or purchase transaction.
              </p>
            </div>
            <div className="term-item">
              <h3>1.3 No Ownership</h3>
              <p>
                Swastik does not own any properties listed on our platform. All properties are owned by 
                their respective sellers. We merely provide a platform for listing and discovery.
              </p>
            </div>
          </div>
        </section>

        {/* Terms for Visitors & Agents (no payment) */}
        {isVisitorOrAgent && (
          <section className="terms-section visitor-agent-terms">
            <h2>2. Terms for Visitors &amp; Agents</h2>
            <div className="terms-list">
              <div className="term-item">
                <h3>2.1 Browsing Only</h3>
                <p>
                  As a Visitor or Agent, you may browse property listings and use the platform for discovery and information.
                  Payment options, document uploads for payment requests, and transaction-related features are not available for your role.
                </p>
              </div>
              <div className="term-item">
                <h3>2.2 No Payment or Transaction Features</h3>
                <p>
                  You will not see pricing options, payment requests, or brokerage commission terms. To access those features,
                  you must register or use the platform as a Buyer or Seller.
                </p>
              </div>
            </div>
          </section>
        )}

        {/* Terms for Sellers - hidden for visitor/agent */}
        {!isVisitorOrAgent && (
        <section className="terms-section">
          <h2>2. Terms for Sellers</h2>
          <div className="terms-list">
            <div className="term-item">
              <h3>2.1 Property Listing</h3>
              <p>
                By listing your property on Swastik, you represent and warrant that:
              </p>
              <ul>
                <li>You are the legal owner or authorized representative of the property</li>
                <li>All property information provided is accurate and truthful</li>
                <li>You have the right to sell or rent the property</li>
                <li>All necessary documents and permissions are in order</li>
              </ul>
            </div>
            <div className="term-item">
              <h3>2.2 Brokerage Commission</h3>
              <p>
                As a broker, Swastik charges a commission fee upon successful completion of a transaction. 
                The commission rate will be communicated to you before listing. Commission is payable only 
                upon successful sale/rental of the property.
              </p>
            </div>
            <div className="term-item">
              <h3>2.3 Property Documents</h3>
              <p>
                Sellers must provide all necessary property documents including:
              </p>
              <ul>
                <li>Property ownership documents (Sale Deed, Title Deed, etc.)</li>
                <li>Property tax receipts</li>
                <li>Encumbrance certificate</li>
                <li>Building plan approvals</li>
                <li>Any other relevant legal documents</li>
              </ul>
              <p>
                Swastik will verify these documents but is not responsible for their authenticity. 
                Buyers should conduct their own due diligence.
              </p>
            </div>
            <div className="term-item">
              <h3>2.4 Property Availability</h3>
              <p>
                You agree to keep your property listing updated. If the property is sold or rented 
                through another channel, you must immediately notify Swastik to remove the listing.
              </p>
            </div>
            <div className="term-item">
              <h3>2.5 Pricing and Negotiations</h3>
              <p>
                You are responsible for setting the property price. Swastik may provide market insights 
                and suggestions, but final pricing decisions rest with you. All negotiations are between 
                you and the buyer directly.
              </p>
            </div>
          </div>
        </section>
        )}

        {/* Terms for Buyers - hidden for visitor/agent */}
        {!isVisitorOrAgent && (
        <section className="terms-section">
          <h2>3. Terms for Buyers</h2>
          <div className="terms-list">
            <div className="term-item">
              <h3>3.1 Property Information</h3>
              <p>
                While Swastik strives to provide accurate property information, we cannot guarantee the 
                accuracy, completeness, or reliability of all property details. Buyers are encouraged to:
              </p>
              <ul>
                <li>Conduct physical property inspections</li>
                <li>Verify all property documents independently</li>
                <li>Consult with legal advisors</li>
                <li>Verify property measurements and amenities</li>
              </ul>
            </div>
            <div className="term-item">
              <h3>3.2 Due Diligence</h3>
              <p>
                <strong>Buyers are solely responsible for conducting their own due diligence.</strong> 
                Swastik acts only as a broker and does not:
              </p>
              <ul>
                <li>Guarantee property title or ownership</li>
                <li>Warrant property condition or quality</li>
                <li>Verify all property claims independently</li>
                <li>Assume liability for property defects or disputes</li>
              </ul>
            </div>
            <div className="term-item">
              <h3>3.3 Payment and Transactions</h3>
              <p>
                All payment transactions are directly between buyer and seller. Swastik does not handle 
                or hold any funds. Buyers should:
              </p>
              <ul>
                <li>Make payments only after verifying property documents</li>
                <li>Use secure payment methods</li>
                <li>Obtain proper receipts and documentation</li>
                <li>Complete transactions through legal channels</li>
              </ul>
            </div>
            <div className="term-item">
              <h3>3.4 Brokerage Fees</h3>
              <p>
                Buyers may be required to pay brokerage fees as agreed upon. These fees are separate 
                from the property price and are payable to Swastik for brokerage services rendered.
              </p>
            </div>
            <div className="term-item">
              <h3>3.5 Property Inspection</h3>
              <p>
                Buyers have the right to inspect properties before purchase. Swastik can facilitate 
                property visits, but buyers must coordinate directly with sellers for inspections.
              </p>
            </div>
          </div>
        </section>
        )}

        {/* Brokerage Disclaimer */}
        <section className="terms-section">
          <h2>{isVisitorOrAgent ? '3' : '4'}. Brokerage Role and Limitations</h2>
          <div className="terms-list">
            <div className="term-item">
              <h3>4.1 Swastik's Role</h3>
              <p>
                Swastik acts exclusively as a real estate broker. Our services include:
              </p>
              <ul>
                <li>Property listing and marketing</li>
                <li>Connecting buyers with sellers</li>
                <li>Facilitating property viewings</li>
                <li>Assisting with documentation processes</li>
                <li>Providing market information and guidance</li>
              </ul>
            </div>
            <div className="term-item">
              <h3>4.2 What Swastik Does NOT Do</h3>
              <p>
                Swastik does NOT:
              </p>
              <ul>
                <li>Own, buy, or sell properties</li>
                <li>Guarantee property titles or ownership</li>
                <li>Warrant property condition or quality</li>
                <li>Handle or hold transaction funds</li>
                <li>Provide legal, financial, or tax advice</li>
                <li>Assume liability for property disputes</li>
                <li>Guarantee transaction completion</li>
              </ul>
            </div>
            <div className="term-item">
              <h3>4.3 No Warranty</h3>
              <p>
                Swastik provides the platform "as is" without warranties of any kind. We do not warrant 
                that properties will meet your requirements or that transactions will be completed successfully.
              </p>
            </div>
          </div>
        </section>

        {/* Liability and Disclaimers */}
        <section className="terms-section">
          <h2>{isVisitorOrAgent ? '4' : '5'}. Liability and Disclaimers</h2>
          <div className="terms-list">
            <div className="term-item">
              <h3>5.1 Limitation of Liability</h3>
              <p>
                Swastik's liability is limited to brokerage services only. We are not liable for:
              </p>
              <ul>
                <li>Property defects or issues discovered after purchase</li>
                <li>Disputes between buyers and sellers</li>
                <li>Financial losses arising from transactions</li>
                <li>Inaccurate property information provided by sellers</li>
                <li>Legal issues related to property ownership</li>
                <li>Any indirect, consequential, or incidental damages</li>
              </ul>
            </div>
            <div className="term-item">
              <h3>5.2 Indemnification</h3>
              <p>
                Users agree to indemnify and hold Swastik harmless from any claims, damages, or losses 
                arising from their use of our platform or transactions conducted through our services.
              </p>
            </div>
            <div className="term-item">
              <h3>5.3 Third-Party Services</h3>
              <p>
                Swastik may provide links to third-party services (legal advisors, financial institutions, 
                etc.). We are not responsible for the services or content provided by these third parties.
              </p>
            </div>
          </div>
        </section>

        {/* User Responsibilities */}
        <section className="terms-section">
          <h2>{isVisitorOrAgent ? '5' : '6'}. User Responsibilities</h2>
          <div className="terms-list">
            <div className="term-item">
              <h3>6.1 Accurate Information</h3>
              <p>
                Users must provide accurate and truthful information. Providing false information may 
                result in account termination and legal action.
              </p>
            </div>
            <div className="term-item">
              <h3>6.2 Legal Compliance</h3>
              <p>
                Users must comply with all applicable laws and regulations related to property transactions 
                in their jurisdiction.
              </p>
            </div>
            <div className="term-item">
              <h3>6.3 Professional Conduct</h3>
              <p>
                Users must conduct themselves professionally and respectfully when interacting with other 
                users and Swastik staff.
              </p>
            </div>
          </div>
        </section>

        {/* Payment and Fees - hidden for visitor/agent */}
        {!isVisitorOrAgent && (
        <section className="terms-section">
          <h2>7. Payment and Fees</h2>
          <div className="terms-list">
            <div className="term-item">
              <h3>7.1 Brokerage Commission</h3>
              <p>
                Swastik charges brokerage commission for successful transactions. Commission rates are 
                communicated before listing and are payable upon transaction completion.
              </p>
            </div>
            <div className="term-item">
              <h3>7.2 Payment Terms</h3>
              <p>
                Commission payments are due within the timeframe specified in the brokerage agreement. 
                Late payments may incur additional charges.
              </p>
            </div>
            <div className="term-item">
              <h3>7.3 Refund Policy</h3>
              <p>
                Brokerage fees are non-refundable once services have been rendered. In case of transaction 
                cancellation due to seller's fault, commission may be adjusted as per the agreement.
              </p>
            </div>
          </div>
        </section>
        )}

        {/* Privacy and Data */}
        <section className="terms-section">
          <h2>{isVisitorOrAgent ? '6' : '8'}. Privacy and Data Protection</h2>
          <div className="terms-list">
            <div className="term-item">
              <h3>8.1 Information Sharing</h3>
              <p>
                Swastik may share user information with potential buyers/sellers to facilitate transactions. 
                We protect user data as per our Privacy Policy.
              </p>
            </div>
            <div className="term-item">
              <h3>8.2 Contact Information</h3>
              <p>
                By using our platform, you consent to being contacted by Swastik and potential 
                buyers/sellers regarding property transactions.
              </p>
            </div>
          </div>
        </section>

        {/* Termination */}
        <section className="terms-section">
          <h2>{isVisitorOrAgent ? '7' : '9'}. Termination</h2>
          <div className="terms-list">
            <div className="term-item">
              <h3>9.1 Account Termination</h3>
              <p>
                Swastik reserves the right to terminate or suspend user accounts for violation of these 
                terms or any fraudulent activity.
              </p>
            </div>
            <div className="term-item">
              <h3>9.2 Listing Removal</h3>
              <p>
                Swastik may remove property listings that violate our policies or contain false information.
              </p>
            </div>
          </div>
        </section>

        {/* Governing Law */}
        <section className="terms-section">
          <h2>{isVisitorOrAgent ? '8' : '10'}. Governing Law</h2>
          <div className="terms-list">
            <div className="term-item">
              <h3>10.1 Applicable Law</h3>
              <p>
                These terms are governed by the laws of India. Any disputes will be subject to the 
                exclusive jurisdiction of Indian courts.
              </p>
            </div>
            <div className="term-item">
              <h3>10.2 Dispute Resolution</h3>
              <p>
                In case of disputes, parties agree to first attempt resolution through mediation. 
                If mediation fails, disputes will be resolved through arbitration as per Indian law.
              </p>
            </div>
          </div>
        </section>

        {/* Contact Information */}
        <section className="terms-section">
          <h2>{isVisitorOrAgent ? '9' : '11'}. Contact Information</h2>
          <div className="terms-list">
            <div className="term-item">
              <p>
                For questions about these Terms and Conditions, please contact us:
              </p>
              <ul>
                <li><strong>Email:</strong> info@swastikdealers.com</li>
                <li><strong>Phone:</strong> +91 123 456 7890</li>
                <li><strong>Address:</strong> 123 Property Street, Real Estate City, India</li>
              </ul>
            </div>
          </div>
        </section>

        {/* Acknowledgment */}
        <section className="acknowledgment-section">
          <div className="acknowledgment-box">
            <h3>By using Swastik's services, you acknowledge that:</h3>
            <ul>
              <li>You have read and understood these Terms and Conditions</li>
              <li>You understand that Swastik acts only as a broker</li>
              {isVisitorOrAgent ? (
                <li>You understand that payment and transaction features are not available for your role (Visitor/Agent)</li>
              ) : (
                <li>You will conduct your own due diligence for property transactions</li>
              )}
              <li>You agree to be bound by these terms</li>
            </ul>
            <p className="last-updated">
              <strong>Last Updated:</strong> {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}

export default TermsAndConditions;
