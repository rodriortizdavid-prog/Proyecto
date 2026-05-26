<?php
include_once(__DIR__ . '/../cache/config.php');

class AssetCSSManager {
    private static array $config;

    /**
     * Carga la configuración desde assetsCSS.json
     */
    private static function loadConfig(): void {
        if (!isset(self::$config)) {
            $jsonPath = __DIR__ . '/assetsCSS.json';
            if (!file_exists($jsonPath)) {
                throw new Exception("Archivo de configuración no encontrado: $jsonPath");
            }
            $json = file_get_contents($jsonPath);
            self::$config = json_decode($json, true);
        }
    }

    /**
     * Obtiene el nombre de la página actual (sin .php)
     */
    private static function getCurrentPage(): string {
        return basename($_SERVER['PHP_SELF'], '.php');
    }

    /**
     * Obtiene los estilos de la página según config
     */
    private static function getStylesForPage(string $page): array {
        $result = [];

        if (isset(self::$config['pages'][$page])) {
            $pageConfig = self::$config['pages'][$page];

            // Estilos de componentes compartidos
            foreach ($pageConfig['components'] ?? [] as $comp) {
                if (!empty(self::$config['shared'][$comp])) {
                    $sharedStyles = self::$config['shared'][$comp];
                    if (is_array($sharedStyles)) {
                        $result = array_merge($result, $sharedStyles);
                    } else {
                        $result[] = $sharedStyles;
                    }
                }
            }

            // Estilos específicos de la página
            foreach ($pageConfig['link'] ?? [] as $style) {
                $result[] = $style;
            }
        }

        return $result;
    }

    /**
     * Detecta automáticamente la carpeta base del proyecto
     */
    private static function getBasePath(): string {
        $scriptName = $_SERVER['SCRIPT_NAME'];
        $parts = explode('/', trim($scriptName, '/'));
        $base = $parts[0] ?? '';

        if (!$base || !preg_match('/^[a-zA-Z][a-zA-Z0-9_-]*$/', $base)) {
            return '';
        }

        $documentRoot = $_SERVER['DOCUMENT_ROOT'];
        $possiblePaths = [
            strtolower($base),
            $base,
            ucfirst(strtolower($base))
        ];

        foreach ($possiblePaths as $testPath) {
            if (is_dir($documentRoot . '/' . $testPath)) {
                return '/' . $testPath;
            }
        }

        return $base ? '/' . $base : '';
    }

    /**
     * Renderiza las etiquetas <link> con rutas correctas
     */
    public static function renderStyles(): void {
        self::loadConfig();
        $page = self::getCurrentPage();
        $styles = self::getStylesForPage($page);

        // ====== DEBUG TO CONSOLE PARA VER LAS RUTAS OBTENIDAS ======
        if (defined('DEBUG_MODE') && DEBUG_MODE) {
            echo "<script>\n";
            echo "console.group('🔧 AssetCSS Manager Debug');\n";
            echo "console.log('📄 Page:', '" . addslashes($page) . "');\n";
            echo "console.log('📁 BasePath:', '" . addslashes(self::getBasePath()) . "');\n";
            echo "console.log('📜 Styles:', " . json_encode($styles) . ");\n";
            echo "console.groupEnd();\n";
            echo "</script>\n";
        }
        // ============================================================

        $basePath = self::getBasePath();

        foreach ($styles as $src) {
            // Input validation
            if (!is_string($src) || !preg_match('/^[\/\w\-\.]+\.css$/', $src)) {
                error_log("AssetCSSManager: Invalid style source detected - " . var_export($src, true));
                continue;
            }

            // Construir URL relativa
            $url = strpos($src, '/') === 0 ? $src : $basePath . '/' . ltrim($src, '/');
            $filePath = $_SERVER['DOCUMENT_ROOT'] . $url;

            // Versionado automático por filemtime
            $version = file_exists($filePath) ? filemtime($filePath) : time();

            // Sanitización
            $safeUrl = htmlspecialchars($url, ENT_QUOTES, 'UTF-8');
            $safeVersion = htmlspecialchars($version, ENT_QUOTES, 'UTF-8');

            // Renderizar <link> con versionado
            echo "<link rel='stylesheet' href='{$safeUrl}?v={$safeVersion}' />\n";

            // Debug en consola
            if (defined('DEBUG_MODE') && DEBUG_MODE) {
                echo "<script>\n";
                echo "console.log('✅ CSS URL:', '" . addslashes($safeUrl) . "?v=" . addslashes($safeVersion) . "');\n";
                echo "</script>\n";
            }
        }
    }
}
?>
