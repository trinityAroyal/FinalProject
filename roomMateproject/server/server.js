// server.js (Express Backend)
const express = require('express');
const cors = require('cors');
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Supabase Configuration
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

// Database Schema
/*
Tables needed:
1. users
   - id (uuid, primary key)
   - full_name (text)
   - age (integer)
   - gender (text)
   - occupation (text)
   - bio (text)
   - created_at (timestamp)

2. preferences
   - user_id (uuid, foreign key to users)
   - cleanliness_level (integer)
   - noise_level (integer)
   - sleep_schedule (text)
   - work_schedule (text)
   - smoking (text)
   - drinking (text)
   - pets (text)
   - guests_frequency (text)
   - social_energy (integer)
   - activities_together (text)
   - preferred_gender (text)
   - min_age (integer)
   - max_age (integer)

3. locations
   - user_id (uuid, foreign key to users)
   - city (text)
   - neighborhood (text)
   - max_commute (integer)
   - min_budget (integer)
   - max_budget (integer)
   - move_in_date (date)
   - lease_duration (text)
*/

// API Endpoints

// 1. Submit user profile
app.post('/api/submit-profile', async (req, res) => {
  try {
    const profile = req.body;
    
    // Insert into users table
    const { data: user, error: userError } = await supabase
      .from('users')
      .insert([{
        full_name: profile.fullName,
        age: profile.age,
        gender: profile.gender,
        occupation: profile.occupation,
        bio: profile.bio
      }])
      .select()
      .single();

    if (userError) throw userError;

    // Insert into preferences table
    const { error: prefError } = await supabase
      .from('preferences')
      .insert([{
        user_id: user.id,
        cleanliness_level: profile.cleanlinessLevel,
        noise_level: profile.noiseLevel,
        sleep_schedule: profile.sleepSchedule,
        work_schedule: profile.workSchedule,
        smoking: profile.smoking,
        drinking: profile.drinking,
        pets: profile.pets,
        guests_frequency: profile.guestsFrequency,
        social_energy: profile.socialEnergy,
        activities_together: profile.activitiesTogether,
        preferred_gender: profile.preferredGender,
        min_age: profile.minAge,
        max_age: profile.maxAge
      }]);

    if (prefError) throw prefError;

    // Insert into locations table
    const { error: locError } = await supabase
      .from('locations')
      .insert([{
        user_id: user.id,
        city: profile.city,
        neighborhood: profile.neighborhood,
        max_commute: profile.maxCommute,
        min_budget: profile.minBudget,
        max_budget: profile.maxBudget,
        move_in_date: profile.moveInDate,
        lease_duration: profile.leaseDuration
      }]);

    if (locError) throw locError;

    res.json({ success: true, userId: user.id });
  } catch (error) {
    console.error('Error submitting profile:', error);
    res.status(500).json({ error: 'Failed to submit profile' });
  }
});

// 2. Find matches
app.post('/api/find-matches', async (req, res) => {
  try {
    const userPrefs = req.body;
    
    // Get all users except current user (in real app, we'd have auth)
    const { data: allUsers, error: usersError } = await supabase
      .from('users')
      .select(`
        *,
        preferences (*),
        locations (*)
      `);

    if (usersError) throw usersError;

    // Calculate compatibility scores
    const matches = allUsers
      .filter(user => {
        // Basic filters
        const userLoc = user.locations[0];
        const userPref = user.preferences[0];
        
        // Age range check
        const ageInRange = user.age >= userPrefs.minAge && user.age <= userPrefs.maxAge;
        
        // Gender preference check
        const genderMatch = 
          userPrefs.preferredGender === '' || 
          userPrefs.preferredGender === 'Any' ||
          userPrefs.preferredGender === user.gender ||
          (userPrefs.preferredGender === 'Same as me' && user.gender === userPrefs.gender);
        
        // Location check (simplified)
        const locationMatch = !userPrefs.city || userLoc.city === userPrefs.city;
        
        // Budget check
        const budgetMatch = 
          userLoc.min_budget <= userPrefs.maxBudget &&
          userLoc.max_budget >= userPrefs.minBudget;
        
        return ageInRange && genderMatch && locationMatch && budgetMatch;
      })
      .map(user => {
        const userPref = user.preferences[0];
        
        // Calculate compatibility score (simplified)
        let score = 50; // Base score
        
        // Lifestyle compatibility
        const cleanlinessDiff = Math.abs(userPref.cleanliness_level - userPrefs.cleanlinessLevel);
        const noiseDiff = Math.abs(userPref.noise_level - userPrefs.noiseLevel);
        const socialDiff = Math.abs(userPref.social_energy - userPrefs.socialEnergy);
        
        score -= (cleanlinessDiff + noiseDiff + socialDiff) * 5;
        
        // Habit compatibility
        if (userPref.smoking !== userPrefs.smoking) score -= 10;
        if (userPref.drinking !== userPrefs.drinking) score -= 5;
        if (userPref.pets !== userPrefs.pets) score -= 15;
        
        // Ensure score is between 0-100
        score = Math.max(0, Math.min(100, score));
        
        return {
          id: user.id,
          name: user.full_name,
          age: user.age,
          gender: user.gender,
          occupation: user.occupation,
          bio: user.bio,
          location: user.locations[0]?.city || 'Unknown',
          compatibilityScore: Math.round(score)
        };
      })
      .sort((a, b) => b.compatibilityScore - a.compatibilityScore)
      .filter(match => match.compatibilityScore >= 60); // Only show matches with 60%+ compatibility

    res.json({ matches });
  } catch (error) {
    console.error('Error finding matches:', error);
    res.status(500).json({ error: 'Failed to find matches' });
  }
});

// 3. Get user profile
app.get('/api/profile/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const { data: user, error } = await supabase
      .from('users')
      .select(`
        *,
        preferences (*),
        locations (*)
      `)
      .eq('id', id)
      .single();

    if (error) throw error;
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ user });
  } catch (error) {
    console.error('Error fetching profile:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

// 4. Update profile
app.put('/api/profile/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    
    // Update user table
    const { error: userError } = await supabase
      .from('users')
      .update({
        full_name: updates.fullName,
        age: updates.age,
        gender: updates.gender,
        occupation: updates.occupation,
        bio: updates.bio
      })
      .eq('id', id);

    if (userError) throw userError;

    // Update preferences table
    const { error: prefError } = await supabase
      .from('preferences')
      .update({
        cleanliness_level: updates.cleanlinessLevel,
        noise_level: updates.noiseLevel,
        sleep_schedule: updates.sleepSchedule,
        work_schedule: updates.workSchedule,
        smoking: updates.smoking,
        drinking: updates.drinking,
        pets: updates.pets,
        guests_frequency: updates.guestsFrequency,
        social_energy: updates.socialEnergy,
        activities_together: updates.activitiesTogether,
        preferred_gender: updates.preferredGender,
        min_age: updates.minAge,
        max_age: updates.maxAge
      })
      .eq('user_id', id);

    if (prefError) throw prefError;

    // Update locations table
    const { error: locError } = await supabase
      .from('locations')
      .update({
        city: updates.city,
        neighborhood: updates.neighborhood,
        max_commute: updates.maxCommute,
        min_budget: updates.minBudget,
        max_budget: updates.maxBudget,
        move_in_date: updates.moveInDate,
        lease_duration: updates.leaseDuration
      })
      .eq('user_id', id);

    if (locError) throw locError;

    res.json({ success: true });
  } catch (error) {
    console.error('Error updating profile:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});