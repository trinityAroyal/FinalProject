// App.jsx
import React, { useState } from 'react';
import './App.css';

function App() {
  const [currentStep, setCurrentStep] = useState(1);
 const [formData, setFormData] = useState({
  // Step 1
  fullName: '',
  age: '',
  gender: '',
  occupation: '',
  bio: '',
  
  // Step 2
  cleanlinessLevel: 3,
  noiseLevel: 3,
  sleepSchedule: '',
  eatingHabits: '',  // Changed from workSchedule
  foodAllergies: [],  // New field
  foodNotes: '',      // New field
  
  // Step 3
  smoking: '',
  drinking: '',
  pets: '',
  
  // Step 4
  guestsFrequency: '',
  socialEnergy: 3,
  activitiesTogether: '',
  
  // Step 5
  preferredGender: '',
  minAge: '',
  maxAge: '',
  
  // Step 6
  city: '',
  neighborhood: '',
  maxCommute: 30,
  minBudget: 500,
  maxBudget: 1500,
  moveInDate: '2025-06-30',
  leaseDuration: ''
});

  const [matches, setMatches] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const nextStep = () => {
    if (currentStep < 6) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async () => {
    setIsLoading(true);
    try {
      // Simulate API call
      const response = await fetch('/api/find-matches', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      });

      // In the find-matches endpoint, add eating habits compatibility:
const matches = allUsers
  .filter(user => {
    // ... existing filters ...
  })
  .map(user => {
    // Calculate compatibility score
    let score = 50; // Base score
    
    // Lifestyle compatibility
    const cleanlinessDiff = Math.abs(user.cleanliness_level - userPrefs.cleanlinessLevel);
    const noiseDiff = Math.abs(user.noise_level - userPrefs.noiseLevel);
    const socialDiff = Math.abs(user.social_energy - userPrefs.socialEnergy);
    
    score -= (cleanlinessDiff + noiseDiff + socialDiff) * 5;
    
    // Eating habits compatibility (if both have eating habits set)
    if (user.eating_habits && userPrefs.eatingHabits) {
      if (user.eating_habits !== userPrefs.eatingHabits) {
        score -= 10; // Deduct for different eating habits
      }
    }
    
    // Check for conflicting allergies
    if (user.food_allergies && userPrefs.foodAllergies) {
      const userAllergies = user.food_allergies.split(',');
      const myAllergies = Array.isArray(userPrefs.foodAllergies) ? userPrefs.foodAllergies : [];
      
      // Check for shared allergies (this is good - they understand each other)
      const sharedAllergies = userAllergies.filter(allergy => myAllergies.includes(allergy));
      if (sharedAllergies.length > 0) {
        score += 5; // Bonus for shared dietary restrictions
      }
    }
    
    // ... rest of compatibility calculation ...
    
    return {
      id: user.id,
      name: user.full_name,
      age: user.age,
      gender: user.gender,
      occupation: user.occupation,
      bio: user.bio,
      eatingHabits: user.eating_habits,  // Add this to display
      foodAllergies: user.food_allergies ? user.food_allergies.split(',') : [],  // Add this
      location: user.city || 'Unknown',
      compatibilityScore: Math.round(score)
    };
  });
      
      const data = await response.json();
      setMatches(data.matches || []);
      setCurrentStep(7); // Results page
    } catch (error) {
      console.error('Error finding matches:', error);
      setMatches([]);
      setCurrentStep(7);
    } finally {
      setIsLoading(false);
    }
  };

  const renderStep = () => {
    switch(currentStep) {
      case 1:
        return <Step1 formData={formData} handleInputChange={handleInputChange} />;
      case 2:
        return <Step2 formData={formData} handleInputChange={handleInputChange} />;
      case 3:
        return <Step3 formData={formData} handleInputChange={handleInputChange} />;
      case 4:
        return <Step4 formData={formData} handleInputChange={handleInputChange} />;
      case 5:
        return <Step5 formData={formData} handleInputChange={handleInputChange} />;
      case 6:
        return <Step6 formData={formData} handleInputChange={handleInputChange} />;
      case 7:
        return <Results matches={matches} formData={formData} setCurrentStep={setCurrentStep} />;
      default:
        return <Welcome setCurrentStep={setCurrentStep} />;
    }
  };

  return (
    <div className="App">
      {currentStep > 0 && currentStep < 7 && (
        <div className="progress-container">
          <div className="progress-bar">
            <div 
              className="progress-fill" 
              style={{ width: `${((currentStep - 1) / 6) * 100}%` }}
            ></div>
          </div>
          <div className="step-indicator">
            Step {currentStep} of 6
          </div>
        </div>
      )}
      
      <div className="container">
        {renderStep()}
        
        {currentStep > 0 && currentStep < 7 && (
          <div className="navigation-buttons">
            <button 
              className="btn btn-secondary" 
              onClick={prevStep}
              disabled={currentStep === 1}
            >
              Back
            </button>
            
            {currentStep === 6 ? (
              <button 
                className="btn btn-primary" 
                onClick={handleSubmit}
                disabled={isLoading}
              >
                {isLoading ? 'Finding Matches...' : 'Find Matches >'}
              </button>
            ) : (
              <button 
                className="btn btn-primary" 
                onClick={nextStep}
              >
                Next >
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// Welcome Component
function Welcome({ setCurrentStep }) {
  return (
    <div className="welcome-container">
      <h1>RoomieMatch</h1>
      <p className="subtitle">
        Find your perfect roommate match! Answer a few questions about yourself and your preferences, 
        and we'll connect you with compatible roommates based on lifestyle, habits, and location.
      </p>
      <button 
        className="btn btn-primary btn-large" 
        onClick={() => setCurrentStep(1)}
      >
        Get Started
      </button>
    </div>
  );
}

// Step Components
function Step1({ formData, handleInputChange }) {
  return (
    <div className="step-container">
      <h2>Basic Information</h2>
      
      <div className="form-group">
        <label>Full Name</label>
        <input 
          type="text" 
          placeholder="Enter your name"
          value={formData.fullName}
          onChange={(e) => handleInputChange('fullName', e.target.value)}
        />
      </div>
      
      <div className="form-row">
        <div className="form-group">
          <label>Age</label>
          <input 
            type="number" 
            value={formData.age}
            onChange={(e) => handleInputChange('age', parseInt(e.target.value))}
          />
        </div>
        
        <div className="form-group">
          <label>Gender</label>
          <select 
            value={formData.gender}
            onChange={(e) => handleInputChange('gender', e.target.value)}
          >
            <option value="">Select</option>
            <option value="Female">Female</option>
            <option value="Non-binary">Non-binary</option>
            <option value="Other">Other</option>
            <option value="Prefer not to say">Prefer not to say</option>
          </select>
        </div>
      </div>
      
      <div className="form-group">
        <label>Major</label>
        <input 
          type="text" 
          value={formData.occupation}
          onChange={(e) => handleInputChange('occupation', e.target.value)}
        />
      </div>
      
      <div className="form-group">
        <label>Short Bio</label>
        <textarea 
          placeholder="Tell us a bit about yourself..."
          value={formData.bio}
          onChange={(e) => handleInputChange('bio', e.target.value)}
          rows="4"
        />
      </div>
    </div>
  );
}

function Step2({ formData, handleInputChange }) {
  // Define food allergy options
  const allergyOptions = [
    'Gluten',
    'Dairy',
    'Nuts',
    'Shellfish',
    'Eggs',
    'Soy',
    'Fish',
    'Peanuts',
    'Wheat',
    'Lactose',
    'Vegetarian',
    'Vegan',
    'Kosher',
    'Halal',
    'Other'
  ];

  // Handle allergy checkbox changes
  const handleAllergyChange = (allergy) => {
    const currentAllergies = formData.foodAllergies || [];
    let newAllergies;
    
    if (currentAllergies.includes(allergy)) {
      // Remove if already selected
      newAllergies = currentAllergies.filter(item => item !== allergy);
    } else {
      // Add if not selected
      newAllergies = [...currentAllergies, allergy];
    }
    
    handleInputChange('foodAllergies', newAllergies);
  };

  // Handle eating habits selection
  const handleEatingHabitsChange = (habit) => {
    handleInputChange('eatingHabits', habit);
  };

  return (
    <div className="step-container">
      <h2>Lifestyle & Habits</h2>
      
      <div className="form-group">
        <label>Cleanliness Level (1 = relaxed, 5 = very tidy)</label>
        <div className="slider-container">
          <span className="slider-label">Relaxed</span>
          <input 
            type="range" 
            min="1" 
            max="5" 
            value={formData.cleanlinessLevel}
            onChange={(e) => handleInputChange('cleanlinessLevel', parseInt(e.target.value))}
            className="slider"
          />
          <span className="slider-label">Very Tidy</span>
        </div>
        <div className="slider-value">Value: {formData.cleanlinessLevel}</div>
      </div>
      
      <div className="form-group">
        <label>Noise Level (1 = quiet, 5 = lively)</label>
        <div className="slider-container">
          <span className="slider-label">Quiet</span>
          <input 
            type="range" 
            min="1" 
            max="5" 
            value={formData.noiseLevel}
            onChange={(e) => handleInputChange('noiseLevel', parseInt(e.target.value))}
            className="slider"
          />
          <span className="slider-label">Lively</span>
        </div>
        <div className="slider-value">Value: {formData.noiseLevel}</div>
      </div>
      
      <div className="form-group">
        <label>Sleep Schedule</label>
        <select 
          value={formData.sleepSchedule}
          onChange={(e) => handleInputChange('sleepSchedule', e.target.value)}
        >
          <option value="">Select schedule</option>
          <option value="Early bird">Early bird (before 10 PM)</option>
          <option value="Night owl">Night owl (after 12 AM)</option>
          <option value="Irregular">Irregular/Varies</option>
        </select>
      </div>
      
      <div className="form-group">
        <label>Eating Habits</label>
        <div className="eating-habits-options">
          {[
            { value: 'cooks_daily', label: 'Cooks daily meals' },
            { value: 'eats_out', label: 'Eats out often' },
            { value: 'meal_prep', label: 'Meal preps on weekends' },
            { value: 'flexible', label: 'Flexible' },
            { value: 'diet_conscious', label: 'Diet conscious' },
          ].map((habit) => (
            <div key={habit.value} className="checkbox-option">
              <input
                type="radio"
                id={habit.value}
                name="eatingHabits"
                checked={formData.eatingHabits === habit.value}
                onChange={() => handleEatingHabitsChange(habit.value)}
              />
              <label htmlFor={habit.value}>{habit.label}</label>
            </div>
          ))}
        </div>
      </div>
      
      <div className="form-group">
        <label>Food Allergies & Dietary Restrictions</label>
        <p className="form-hint"><em>Select all that apply</em></p>
        <div className="allergy-grid">
          {allergyOptions.map((allergy) => (
            <div key={allergy} className="checkbox-option">
              <input
                type="checkbox"
                id={`allergy-${allergy}`}
                checked={(formData.foodAllergies || []).includes(allergy)}
                onChange={() => handleAllergyChange(allergy)}
              />
              <label htmlFor={`allergy-${allergy}`}>{allergy}</label>
            </div>
          ))}
        </div>
      </div>
      
      <div className="form-group">
        <label>Additional Food Preferences & Notes</label>
        <textarea 
          placeholder="e.g., I prefer organic food, I don't eat red meat, I love cooking Indian food, etc."
          value={formData.foodNotes || ''}
          onChange={(e) => handleInputChange('foodNotes', e.target.value)}
          rows="4"
        />
        <p className="form-hint">Tell us more about your food preferences, cooking habits, or anything else about eating</p>
      </div>
    </div>
  );
}

function Step3({ formData, handleInputChange }) {
  return (
    <div className="step-container">
      <h2>Habits</h2>
      
      <div className="form-group">
        <label>Smoking</label>
        <select 
          value={formData.smoking}
          onChange={(e) => handleInputChange('smoking', e.target.value)}
        >
          <option value="">Select option</option>
          <option value="Never">Never</option>
          <option value="Occasionally">Occasionally</option>
          <option value="Regularly">Regularly</option>
          <option value="420-friendly">420-friendly</option>
        </select>
      </div>
      
      <div className="form-group">
        <label>Drinking</label>
        <select 
          value={formData.drinking}
          onChange={(e) => handleInputChange('drinking', e.target.value)}
        >
          <option value="">Select option</option>
          <option value="Never">Never</option>
          <option value="Socially">Socially</option>
          <option value="Regularly">Regularly</option>
        </select>
      </div>
      
      <div className="form-group">
        <label>Pets</label>
        <select 
          value={formData.pets}
          onChange={(e) => handleInputChange('pets', e.target.value)}
        >
          <option value="">Select option</option>
          <option value="Have pets">Have pets</option>
          <option value="Em pets">Have [emotional support] pets</option>
          <option value="Service pets">Have [service] pets</option>
          <option value="Want pets">Want pets</option>
          <option value="No pets">No pets</option>
          <option value="Allergic">Allergic to pets</option>
        </select>
      </div>
    </div>
  );
}

function Step4({ formData, handleInputChange }) {
  return (
    <div className="step-container">
      <h2>Social Preferences</h2>
      
      <div className="form-group">
        <label>How often do you have guests over?</label>
        <select 
          value={formData.guestsFrequency}
          onChange={(e) => handleInputChange('guestsFrequency', e.target.value)}
        >
          <option value="">Select frequency</option>
          <option value="Never">Never</option>
          <option value="Rarely">Rarely</option>
          <option value="Weekly">Weekly</option>
          <option value="Multiple times a week">Multiple times a week</option>
          <option value="Daily">Daily</option>
        </select>
      </div>
      
      <div className="form-group">
        <label>Social Energy (1 = introverted, 5 = extroverted)</label>
        <div className="slider-container">
          <span className="slider-label">Introvert</span>
          <input 
            type="range" 
            min="1" 
            max="5" 
            value={formData.socialEnergy}
            onChange={(e) => handleInputChange('socialEnergy', parseInt(e.target.value))}
            className="slider"
          />
          <span className="slider-label">Extrovert</span>
        </div>
        <div className="slider-value">Value: {formData.socialEnergy}</div>
      </div>
      
      <div className="form-group">
        <label>Would you like to do activities together with roommates?</label>
        <select 
          value={formData.activitiesTogether}
          onChange={(e) => handleInputChange('activitiesTogether', e.target.value)}
        >
          <option value="">Select preference</option>
          <option value="Yes, regularly">Yes, regularly</option>
          <option value="Occasionally">Occasionally</option>
          <option value="Rarely">Rarely</option>
          <option value="No">No, prefer to keep separate</option>
        </select>
      </div>
    </div>
  );
}

function Step5({ formData, handleInputChange }) {
  return (
    <div className="step-container">
      <h2>Roommate Preferences</h2>
      
      <div className="form-group">
        <label>Preferred Roommate Gender</label>
        <select 
          value={formData.preferredGender}
          onChange={(e) => handleInputChange('preferredGender', e.target.value)}
        >
          <option value="">Select preference</option>
          <option value="Any">Any</option>
          <option value="Male">Non-binary</option>
          <option value="Female">Female</option>
          <option value="Same as me">Same as me</option>
        </select>
      </div>
      
      <div className="form-group">
        <label>Preferred Age Range</label>
        <div className="range-container">
          <div className="range-inputs">
            <div className="range-input-group">
              <label>Min Age</label>
              <input 
                type="number" 
                min="17" 
                max="100"
                value={formData.minAge}
                onChange={(e) => handleInputChange('minAge', parseInt(e.target.value))}
              />
            </div>
            <div className="range-dash">-</div>
            <div className="range-input-group">
              <label>Max Age</label>
              <input 
                type="number" 
                min="17" 
                max="100"
                value={formData.maxAge}
                onChange={(e) => handleInputChange('maxAge', parseInt(e.target.value))}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Step6({ formData, handleInputChange }) {
  return (
    <div className="step-container">
      <h2>Location & Housing</h2>
      
      <div className="form-group">
        <label>City</label>
        <input 
          type="text" 
          placeholder="e.g., Atlanta"
          value={formData.city}
          onChange={(e) => handleInputChange('city', e.target.value)}
        />
      </div>
      
      <div className="form-group">
        <label>Preferred Neighborhood (Optional)</label>
        <input 
          type="text" 
          placeholder="e.g., Atlantic Station"
          value={formData.neighborhood}
          onChange={(e) => handleInputChange('neighborhood', e.target.value)}
        />
      </div>
      
      <div className="form-group">
        <label>Max Commute Time: {formData.maxCommute} minutes</label>
        <input 
          type="range" 
          min="5" 
          max="120" 
          step="5"
          value={formData.maxCommute}
          onChange={(e) => handleInputChange('maxCommute', parseInt(e.target.value))}
          className="slider"
        />
      </div>
      
      <div className="form-group">
        <label>Monthly Budget Range ($)</label>
        <div className="budget-container">
          <div className="budget-inputs">
            <input 
              type="number" 
              value={formData.minBudget}
              onChange={(e) => handleInputChange('minBudget', parseInt(e.target.value))}
            />
            <span className="budget-dash">-</span>
            <input 
              type="number" 
              value={formData.maxBudget}
              onChange={(e) => handleInputChange('maxBudget', parseInt(e.target.value))}
            />
          </div>
        </div>
      </div>
      
      <div className="form-group">
        <label>Desired Move-in Date</label>
        <input 
          type="date" 
          value={formData.moveInDate}
          onChange={(e) => handleInputChange('moveInDate', e.target.value)}
        />
      </div>
      
      <div className="form-group">
        <label>Lease Duration Preference</label>
        <select 
          value={formData.leaseDuration}
          onChange={(e) => handleInputChange('leaseDuration', e.target.value)}
        >
          <option value="">Select duration</option>
          <option value="6 months">6 months</option>
          <option value="9 months">9 months</option>
          <option value="1 year">1 year</option>
          <option value="Month-to-month">Month-to-month</option>
        </select>
      </div>
    </div>
  );
}

function Results({ matches, formData, setCurrentStep }) {
  const hasMatches = matches.length > 0;

  return (
    <div className="results-container">
      <h2>Your Matches</h2>
      
      {hasMatches ? (
        <div className="matches-found">
          <div className="matches-count">
            Found {matches.length} compatible {matches.length === 1 ? 'roommate' : 'roommates'}
          </div>
          
          <div className="matches-list">
            {matches.map((match, index) => (
              <div key={index} className="match-card">
                <div className="match-header">
                  <div className="match-name">{match.name}</div>
                  <div className="match-age">{match.age} years old</div>
                </div>
                <div className="match-details">
                  <div className="match-occupation">{match.occupation}</div>
                  <div className="match-location">{match.location}</div>
                  <div className="match-bio">{match.bio}</div>
                </div>
                <div className="match-score">
                  Compatibility: {match.compatibilityScore}%
                </div>
                <button className="btn btn-secondary">View Profile</button>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="no-matches">
          <div className="no-matches-icon">😔</div>
          <h3>Found 0 compatible roommates</h3>
          <p>No matches found with your current criteria. Try adjusting your preferences or expanding your search.</p>
          
          <div className="profile-summary">
            <h4>Your Profile Summary</h4>
            <div className="summary-details">
              <div><strong>Location:</strong> {formData.city || 'Not specified'}</div>
              <div><strong>Budget:</strong> ${formData.minBudget} - ${formData.maxBudget}</div>
              <div><strong>Move-in:</strong> {formData.moveInDate || 'Flexible'}</div>
            </div>
          </div>
          
          <div className="results-actions">
            <button 
              className="btn btn-secondary" 
              onClick={() => setCurrentStep(1)}
            >
              Start Over
            </button>
            <button 
              className="btn btn-primary" 
              onClick={() => setCurrentStep(6)}
            >
              Update Preferences
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;