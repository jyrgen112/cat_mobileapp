import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { WebView } from 'react-native-webview';
import { Ionicons } from '@expo/vector-icons';
import SettingsModal from '../components/SettingsModal';
import { useSettings } from '../context/SettingsContext';

export default function DonationScreen() {
  const [settingsVisible, setSettingsVisible] = useState(false);
  const [loading, setLoading] = useState(true);
  const [webViewReady, setWebViewReady] = useState(false);
  const webViewRef = useRef(null);
  const { darkMode, getText, donationWebViewReady } = useSettings();

  const bg = darkMode ? '#1A1A1A' : '#FFF5F7';
  const textColor = darkMode ? '#FFF' : '#333';

  // If WebView was pre-loaded, show it immediately
  React.useEffect(() => {
    if (donationWebViewReady) {
      setLoading(false);
      setWebViewReady(true);
      console.log('Using pre-loaded donation WebView');
    }
  }, [donationWebViewReady]);

  // Inject CSS to hide header, footer, sidebar and only show donation content
  const injectedJavaScript = `
    (function() {
      // Hide body first to prevent flash
      document.body.style.visibility = 'hidden';
      
      // Inject CSS
      const style = document.createElement('style');
      style.textContent = \`
        /* Hide header and navigation */
        header, .site-header, nav, .navigation, .menu, #masthead {
          display: none !important;
        }
        
        /* Hide footer */
        footer, .site-footer, #colophon {
          display: none !important;
        }
        
        /* Hide sidebar */
        aside, .sidebar, .widget-area {
          display: none !important;
        }
        
        /* Make content full width */
        .site-content, #content, .content-area, article, main {
          width: 100% !important;
          max-width: 100% !important;
          margin: 0 !important;
          padding: 10px !important;
        }
        
        /* Hide breadcrumbs and extra navigation */
        .breadcrumbs, .breadcrumb, .nav-links {
          display: none !important;
        }
        
        /* Clean up spacing */
        body {
          background: white !important;
          padding: 0 !important;
          margin: 0 !important;
        }
        
        /* Hide any other navigation elements */
        .site-navigation, .main-navigation, #site-navigation {
          display: none !important;
        }
      \`;
      document.head.appendChild(style);
      
      // Wait for DOM to be fully loaded
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function() {
          setTimeout(() => {
            document.body.style.visibility = 'visible';
            window.ReactNativeWebView.postMessage('ready');
          }, 100);
        });
      } else {
        setTimeout(() => {
          document.body.style.visibility = 'visible';
          window.ReactNativeWebView.postMessage('ready');
        }, 100);
      }
      
      // Prevent external links from navigating away
      document.addEventListener('click', function(e) {
        const target = e.target.closest('a');
        if (target && target.href) {
          const currentDomain = 'saareloomad.ee';
          const linkUrl = new URL(target.href);
          
          // If link goes to external site, prevent it
          if (!linkUrl.hostname.includes(currentDomain)) {
            e.preventDefault();
            return false;
          }
        }
      }, true);
      
      true; // Required for injectedJavaScript
    })();
  `;

  const handleMessage = (event) => {
    if (event.nativeEvent.data === 'ready') {
      setWebViewReady(true);
      setLoading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.title, { color: textColor }]}>
            💝 {getText('Donate', 'Anneta')}
          </Text>
          <Text style={[styles.subtitle, { color: darkMode ? '#AAA' : '#666' }]}>
            {getText('Support Saaremaa Animal Shelter', 'Toeta Saaremaa loomade turvakodu')}
          </Text>
        </View>
        <TouchableOpacity 
          style={[styles.settingsButton, darkMode && styles.settingsButtonDark]}
          onPress={() => setSettingsVisible(true)}
        >
          <Ionicons name="settings-outline" size={24} color={textColor} />
        </TouchableOpacity>
      </View>

      {/* Loading indicator - shown until CSS is applied */}
      {loading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="#E8944A" />
          <Text style={[styles.loadingText, { color: darkMode ? '#AAA' : '#666' }]}>
            {getText('Loading donation page...', 'Laaditakse annetamise lehte...')}
          </Text>
        </View>
      )}

      {/* Donation WebView - hidden until ready */}
      <View style={[styles.webviewContainer, { opacity: webViewReady ? 1 : 0 }]}>
        <WebView
          ref={webViewRef}
          source={{ uri: 'https://saareloomad.ee/aita-meil-aidata/anneta/' }}
          style={styles.webview}
          injectedJavaScript={injectedJavaScript}
          onMessage={handleMessage}
          onLoadStart={() => {
            setLoading(true);
            setWebViewReady(false);
          }}
          onError={(syntheticEvent) => {
            const { nativeEvent } = syntheticEvent;
            console.warn('WebView error: ', nativeEvent);
            setLoading(false);
          }}
          // Prevent navigating to external sites
          onShouldStartLoadWithRequest={(request) => {
            // Only allow saareloomad.ee domain
            if (request.url.includes('saareloomad.ee')) {
              return true;
            }
            return false;
          }}
        />
      </View>

      <SettingsModal 
        visible={settingsVisible}
        onClose={() => setSettingsVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 55,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
  },
  subtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  settingsButton: {
    backgroundColor: 'rgba(255,255,255,0.5)',
    padding: 9,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: '#111',
  },
  settingsButtonDark: {
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderColor: '#fff',
  },
  webviewContainer: {
    flex: 1,
  },
  webview: {
    flex: 1,
    backgroundColor: 'white',
  },
  loadingOverlay: {
    position: 'absolute',
    top: '50%',
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 10,
    gap: 12,
  },
  loadingText: {
    fontSize: 14,
  },
});