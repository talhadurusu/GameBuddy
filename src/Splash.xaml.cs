using System.Windows;

namespace GameBuddy;

// acilis katmani: sayfa ilk karesini cizene kadar ana pencerenin ustunde durur, onunla birlikte tasinir
public partial class Splash : Window {
    public Splash(Window o) {
        InitializeComponent();
        SplashName.Text = Hub.AppName;
        Owner = o;
        void Fit() {
            if (o.WindowState != WindowState.Normal) {
                Close();
                return;
            }
            Left = o.Left + 4;
            Top = o.Top + 4;
            Width = Math.Max(1, o.ActualWidth - 8);
            Height = Math.Max(1, o.ActualHeight - 8);
        }
        EventHandler mv = (_, _) => Fit();
        SizeChangedEventHandler sz = (_, _) => Fit();
        o.LocationChanged += mv;
        o.SizeChanged += sz;
        Closing += (_, _) => {
            o.LocationChanged -= mv;
            o.SizeChanged -= sz;
        };
        Fit();
    }
}
