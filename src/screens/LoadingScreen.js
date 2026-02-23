import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const CAT_FACTS = {
  english: [
    "Cats spend 70% of their lives sleeping!",
    "A group of cats is called a 'clowder'",
    "Cats have over 20 vocalizations, including the purr",
    "A cat's purr vibrates at a frequency that promotes healing",
    "Cats can rotate their ears 180 degrees",
    "A cat's nose print is as unique as a human fingerprint",
    "Cats can jump up to 6 times their own length!",
    "Adult cats only meow to communicate with humans",
    "Cats have a third eyelid called a 'haw'",
    "A cat's heart beats almost twice as fast as a human's",
    "Cats have 32 muscles in each ear",
    "A cat can run up to 48 km/h in short bursts",
    "Cats have been domesticated for over 4,000 years",
    "A cat's brain is 90% similar to a human's brain",
    "Cats can drink seawater to survive",
    "Cats spend about 30-50% of their day grooming",
    "A cat's whiskers are the same width as its body",
    "Cats have a special reflective layer in their eyes called tapetum",
    "The oldest known cat lived to be 38 years old",
    "Cats can make over 100 different sounds",
    "Shelter cats are just as loving as any other cat!",
    "Every year millions of cats wait for a loving home",
    "Adopting a cat saves two lives - theirs and the next one who takes their spot",
    "Cats in shelters are often already vaccinated and microchipped",
    "Senior cats make wonderful, calm companions!",
  ],
  estonian: [
    "Kassid veedavad 70% oma elust magades!",
    "Kasside gruppi nimetatakse 'clowder'iks",
    "Kassidel on üle 20 häälitsuse, sealhulgas nurrumine",
    "Kassi nurrumine aitab kiirendada luude paranemist",
    "Kassid saavad oma kõrvu 180 kraadi pöörata",
    "Kassi ninaprint on sama ainulaadne kui inimese sõrmejälg",
    "Kassid suudavad hüpata kuni 6 korda oma pikkuse!",
    "Täiskasvanud kassid mäuguvad ainult inimestega suheldes",
    "Kassidel on kolmas silmalaud, mida nimetatakse 'haw'ks",
    "Kassi süda lööb peaaegu kaks korda kiiremini kui inimesel",
    "Kassidel on kummaski kõrvas 32 lihast",
    "Kass suudab lühikeste jooksudega kiirendada kuni 48 km/h",
    "Kassid on olnud kodustatud üle 4000 aasta",
    "Kassi aju on 90% sarnane inimese ajuga",
    "Kassid saavad ellujäämiseks juua merevett",
    "Kassid veedavad umbes 30-50% päevast end puhastades",
    "Kassi vurrud on sama laiad kui tema keha",
    "Kassidel on silmades eriline peegeldav kiht nimega tapetum",
    "Vanim teadaolev kass elas 38-aastaseks",
    "Kassid saavad teha üle 100 erineva heli",
    "Varjupaigakassid on sama armastusväärset kui kõik teised kassid!",
    "Iga aasta ootavad miljonid kassid armast kodu",
    "Kassi adopteerimine päästab kaks elu - nende oma ja järgmise oma",
    "Varjupaigakassid on sageli juba vaktsineeritud ja kiibistatud",
    "Vanemad kassid on suurepärased, rahulikud kaaslased!",
  ],
};

export default function LoadingScreen() {
  const [progress, setProgress] = useState(0);
  const [currentFact, setCurrentFact] = useState('');
  const [language, setLanguage] = useState('english');

  // Load language setting
  useEffect(() => {
    const loadLanguage = async () => {
      try {
        const saved = await AsyncStorage.getItem('appSettings');
        if (saved) {
          const settings = JSON.parse(saved);
          if (settings.language) setLanguage(settings.language);
        }
      } catch (e) {
        console.log('Error loading language:', e);
      }
    };
    loadLanguage();
  }, []);

  // Pick random fact when language is loaded
  useEffect(() => {
    const facts = CAT_FACTS[language] || CAT_FACTS.english;
    setCurrentFact(facts[Math.floor(Math.random() * facts.length)]);
  }, [language]);

  // Change fact every 4 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      const facts = CAT_FACTS[language] || CAT_FACTS.english;
      setCurrentFact(facts[Math.floor(Math.random() * facts.length)]);
    }, 4000);
    return () => clearInterval(interval);
  }, [language]);

  // Progress bar
  useEffect(() => {
    const timer = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) { clearInterval(timer); return 100; }
        return prev + 2;
      });
    }, 60);
    return () => clearInterval(timer);
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.logoText}>🐱</Text>
      <Text style={styles.appName}>
        {language === 'estonian' ? 'Kassihooldus' : 'Cat Shelter Care'}
      </Text>

      <View style={styles.progressSection}>
        <Text style={styles.percentageText}>{progress}%</Text>
        <View style={styles.progressBarContainer}>
          <View style={[styles.progressBar, { width: `${progress}%` }]} />
        </View>
        <Text style={styles.catFact}>{currentFact}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF5F7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    fontSize: 100,
  },
  appName: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FF6B9D',
    marginBottom: 100,
    textAlign: 'center',
  },
  progressSection: {
    position: 'absolute',
    bottom: 100,
    width: '80%',
    alignItems: 'center',
  },
  percentageText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 10,
  },
  progressBarContainer: {
    width: '100%',
    height: 10,
    backgroundColor: '#E0E0E0',
    borderRadius: 5,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#FF6B9D',
    borderRadius: 5,
  },
  catFact: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginTop: 15,
    fontStyle: 'italic',
    lineHeight: 20,
  },
});