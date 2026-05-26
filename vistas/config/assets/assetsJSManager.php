<?php
include_once(__DIR__ . '/../cache/config.php');

class AssetJSManager {
    private static array $config;

    /**
     * Carga la configuración desde assetsJS.json
     */
    private static function loadConfig(): void {
        if (!isset(self::$config)) {
            $jsonPath = __DIR__ . '/assetsJS.json';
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
     * Obtiene los scripts de la página según config
     */
    private static function getScriptsForPage(string $page): array {
        $result = [];

        if (isset(self::$config['pages'][$page])) {
            $pageConfig = self::$config['pages'][$page];

            // Scripts de componentes compartidos
            foreach ($pageConfig['components'] ?? [] as $comp) {
                if (!empty(self::$config['shared'][$comp])) {
                    $sharedScripts = self::$config['shared'][$comp];
                    // Puede ser un string o un array de scripts
                    if (is_array($sharedScripts)) {
                        $result = array_merge($result, $sharedScripts);
                    } else {
                        $result[] = $sharedScripts;
                    }
                }
            }

            // Scripts específicos de la página
            foreach ($pageConfig['scripts'] ?? [] as $script) {
                $result[] = $script;
            }
        }

        return $result;
    }

    /**
     * Detecta automáticamente la carpeta base del proyecto
     * Ejemplos:
     *  - localhost/git → "/git"
     *  - ibaccga3018/Integracion → "/Integracion"
     *  - ibaccga3018/GS → "/GS"
     */
    private static function getBasePath(): string {
        $scriptName = $_SERVER['SCRIPT_NAME']; // ej: /GIT/vistas/home.php
        $parts = explode('/', trim($scriptName, '/'));
        $base = $parts[0] ?? '';
        
        // Security: Validate base path against known project directories
        if (!$base || !preg_match('/^[a-zA-Z][a-zA-Z0-9_-]*$/', $base)) {
            return '';
        }
        
        // Resource Efficiency: Check physical directory existence and normalize case
        $documentRoot = $_SERVER['DOCUMENT_ROOT'];
        $possiblePaths = [
            strtolower($base),  // git
            $base,              // GIT (keep original)
            ucfirst(strtolower($base)) // Git
        ];
        
        foreach ($possiblePaths as $testPath) {
            if (is_dir($documentRoot . '/' . $testPath)) {
                return '/' . $testPath;
            }
        }
        
        // Fallback: return original if no physical match found
        return $base ? '/' . $base : '';
    }

    /**
     * Renderiza las etiquetas <script> con rutas correctas
     */
    public static function renderScripts(): void {
        self::loadConfig();
        $page = self::getCurrentPage();
        $scripts = self::getScriptsForPage($page);
        
        // ====== DEBUG TO CONSOLE PARA VER LAS RUTAS OBTENIDAS ======
        if (defined('DEBUG_MODE') && DEBUG_MODE) {
            echo "<script>\n";
            echo "console.group('🔧 AssetJS Manager Debug');\n";
            echo "console.log('📄 Page:', '" . addslashes($page) . "');\n";
            echo "console.log('📁 BasePath:', '" . addslashes(self::getBasePath()) . "');\n";
            echo "console.log('📜 Scripts:', " . json_encode($scripts) . ");\n";
            echo "console.log('🌐 SCRIPT_NAME:', '" . addslashes($_SERVER['SCRIPT_NAME']) . "');\n";
            echo "console.log('🔗 REQUEST_URI:', '" . addslashes($_SERVER['REQUEST_URI']) . "');\n";
            echo "console.groupEnd();\n";
            echo "</script>\n";
        }
        // ============================
        
        $basePath = self::getBasePath();
        
        // Security: Validate and sanitize each script source before output
        foreach ($scripts as $src) {
            // Input validation: Ensure secure file path patterns (Security by Design)
            if (!is_string($src) || !preg_match('/^[\/\w\-\.]+\.js$/', $src)) {
                error_log("AssetJSManager: Invalid script source detected - " . var_export($src, true));
                continue; // Skip invalid sources for security
            }
            
            // Construct URL with proper path resolution (Resource Efficiency)
            $url = strpos($src, '/') === 0 ? $src : $basePath . '/' . ltrim($src, '/');
            $fullUrl = $basePath . $url;
            
            // Output sanitization for XSS prevention (Security by Design)
            $safeUrl = htmlspecialchars($fullUrl, ENT_QUOTES, 'UTF-8');
            $safeVersion = htmlspecialchars(APP_VERSION, ENT_QUOTES, 'UTF-8');
            
            // Semantic HTML with modern module loading (Accessibility & Green Software)
            echo "<script src='{$safeUrl}?v={$safeVersion}' type='module' defer></script>\n";
            
            // DEBUG PARA VER EN CONSOLA LAS RUTAS GENERADAS
            if (defined('DEBUG_MODE') && DEBUG_MODE) {
                echo "<script>\n";
                echo "console.group('✅ URL:', '" . addslashes($safeUrl) . "?v=" . addslashes($safeVersion) . "');\n";
                echo "console.groupEnd();\n";
                echo "</script>\n";
            }
        }
    }
}
?>
