export const mainTemplate = `
        <div class="wrapper">
            <div class="control" tabindex="0" role="combobox" aria-controls="" aria-expanded="false">
              <div class="selected"></div>
              <div class="arrow" aria-hidden="true">▾</div>
            </div>
            <ul class="options" id="" role="listbox" tabindex="-1"></ul>
        </div>
`;

export const componentStyle = `
        <style>

                *::selection {
                    background: transparent;
                    color: inherit;
                }

                :host{
                    display:inline-block; 
                    font-family:inherit; 
                }
    
                .wrapper{ 
                    position:relative; display:inline-block; 
                    min-width:240px; 
                }

                .disabled wrapper, .disabled .control {
                    pointer-events: none;
                    opacity: 0.6;
                }
    
                .control{ 
                    display:flex; 
                    align-items:center; 
                    justify-content:space-between; 
                    gap:0.5rem; 
                    padding:0.0rem 0.9rem; 
                    cursor:pointer; 
                    background: #A615E3 !important;
                    color: white; 
                    border-radius: 8px; 
                    transition: background 0.2s, opacity 0.2s; 
                }
    
                .control.disabled{ 
                    background: #868686; color: #e0e0e0; 
                    cursor: not-allowed; 
                }
    
                .controls { 
                    display:flex; 
                    gap:0.5rem; 
                    align-items:center; 
                    flex-wrap:wrap;
                }
    
                .selected{ 
                    white-space:nowrap; overflow:hidden; 
                    text-overflow:ellipsis; 
                    font-weight: bold;
                }
                
                .arrow{ 
                    margin-left:8px; 
                    font-size:1.7rem; 
                    color:white; 
                    transition:transform 0.18s, color 0.2s; 
                }
                
                .arrow.open{ 
                    transform:rotate(180deg); 
                }
                
                .options{
                        position:fixed;
                        margin-top:0;
                        z-index:9999; 
                        list-style:none; 
                        padding:6px; 
                        border-radius:10px;
                        border:2px solid #9E5FB4; 
                        background:linear-gradient(180deg,#fff,#faf0ff); 
                        box-shadow:0 12px 30px rgba(6,0,30,0.12); 
                        max-height:220px; 
                        overflow:auto;
                        
                        display:none;
                        opacity:0;   
                        transform:translateY(-5px); 
                        transition:opacity 0.2s ease, transform 0.2s ease; 
                    }
    
                .options.open{ 
                    display:block; opacity:1; 
                    transform:translateY(0); 
                }
                
                .option{ 
                    padding:0.6rem 0.9rem; 
                    border-radius:6px; 
                    margin:4px 0; 
                    background:#f9f0fb; 
                    color:#4a148c; 
                    cursor:pointer; 
                }
                
                .option[aria-selected="true"]{ 
                    background:#A615E3; 
                    color:white; 
                }
                
                .option:hover, .option.highlight{ 
                    background: #9E5FB4; 
                    color:white; 
                }
                
                .options::-webkit-scrollbar{ 
                    width:10px 
                }
                
                .options::-webkit-scrollbar-thumb{ 
                    background:linear-gradient(180deg,#9E5FB4,#A615E3); 
                    border-radius:10px 
                }

                :host(.sortedSelect) .wrapper {
                    width: 7.5rem !important;
                    min-width: 7.5rem !important;
                    max-width: 7.5rem !important;
                }

                .control:focus {
                    outline: none;
                    box-shadow: 0 0 0 3px rgba(166, 21, 227, 0.4);
                }

                .control:focus-visible {
                    outline: none;
                    box-shadow: 0 0 0 3px rgba(166, 21, 227, 0.5);
                }

                .option.highlighted {
                    background: #9E5FB4;
                    color: white;
                }

    </style>
`;
