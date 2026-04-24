import React, { useState, useRef } from 'react';
import { View, StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';

// This component pre-loads the donation WebView in the background
export default function DonationPreloader({ onReady }) {
  const [webViewReady, setWebViewReady] = useState(false);
  const webViewRef = useRef(null);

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
      
      // Prevent external link navigation
      document.addEventListener('click', function(e) {
        const target = e.target.closest('a');
        if (target && target.href) {
          const url = new URL(target.href);
          if (url.hostname !== 'saareloomad.ee') {
            e.preventDefault();
          }
        }
      }, true);
    })();
    true;
  `;

  const handleMessage = (event) => {
    if (event.nativeEvent.data === 'ready') {
      setWebViewReady(true);
      if (onReady) {
        onReady(webViewRef.current);
      }
      console.log('Donation WebView pre-loaded and ready!');
    }
  };

  return (
    <View style={styles.hidden}>
      <WebView
        ref={webViewRef}
        source={{ uri: 'https://saareloomad.ee/aita-meil-aidata/anneta/' }}
        injectedJavaScript={injectedJavaScript}
        onMessage={handleMessage}
        originWhitelist={['https://saareloomad.ee']}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        startInLoadingState={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  hidden: {
    position: 'absolute',
    width: 1,
    height: 1,
    opacity: 0,
    overflow: 'hidden',
  },
});