function clearGitHubCache() {
    console.log('GitHub cache clearing function called');
    clearBrowserCache();
}

setTimeout(clearBrowserCache, 100);

function formatRepoNameForDisplay(repoName) {
    if (!repoName) return '';
    let formattedName = repoName.replace(/[-_]/g, ' ');
    formattedName = formattedName.toUpperCase();
    return formattedName;
}

function clearBrowserCache() {
    console.log('Clearing browser cache...');
    try {
        if (window.caches) {
            caches.keys().then(cacheNames => {
                return Promise.all(
                    cacheNames.map(cacheName => {
                        return caches.delete(cacheName);
                    })
                );
            });
        }
    } catch (e) {
        console.log('Browser cache API not available:', e);
    }
    return new Date().getTime();
}

function clearAllGitHubCache() {
    return clearBrowserCache();
}

async function fetchGitHubProjects() {
    try {
        const cacheBuster = clearBrowserCache();
        console.log('Fetching fresh data from GitHub API');

        const reposResponse = await fetch(`https://api.github.com/users/TFelbor/repos?per_page=100&timestamp=${cacheBuster}`, {
            method: 'GET',
            mode: 'cors',
            cache: 'no-store'
        });
        
        if (!reposResponse.ok) {
            throw new Error(`GitHub API error: ${reposResponse.status}`);
        }

        const repos = await reposResponse.json();
        console.log(`Fetched ${repos.length} repositories from GitHub API`);

        const excludedRepos = [
            'TFelbor',
            'portfolio-website',
            'agno_library',
            'AI_Resources',
            'GPT_Me',
            'awesome-ai-agents',
            'web-particle-simulator'
        ];

        const ensureIncluded = [
            'timeo-java',
            'skio-java',
            'sorting-algs-runtime-analysis',
            'parser-java',
            'simple-uno-javafx',
            'simple-stock-tracking-app-javafx'
        ];

        const filteredRepos = repos.filter(repo => {
            if (ensureIncluded.includes(repo.name)) {
                return true;
            }
            if (excludedRepos.includes(repo.name)) {
                return false;
            }
            if (repo.fork && repo.name !== 'ai-hedge-fund') {
                return false;
            }
            return true;
        });

        filteredRepos.sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));

        const mostRecent = filteredRepos[0];
        const portfolioProjects = [];
        
        const otherProjects = filteredRepos.map(project => {
            const languages = project.language ? [project.language] : [];
            
            const topics = project.topics ? project.topics.map(topic => 
                topic.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')
            ) : [];

            let title = project.description || formatRepoNameForDisplay(project.name);
            let description = "View this project on GitHub for more details.";

            if (project.name === "ai-asset-eval-team") {
                title = "A.I. Enhanced Finance Dashboard";
                description = "An AI-powered dashboard for comprehensive analysis of different financial securities including stocks, cryptocurrencies, REITs, and ETFs.";
            }

            return {
                name: project.name,
                html_url: project.html_url,
                title: title,
                description: description,
                languages: languages,
                technologies: topics
            };
        });

        const mostRecentData = otherProjects.find(p => p.name === mostRecent.name) || otherProjects[0];

        return {
            mostRecent: mostRecentData,
            portfolioProjects,
            otherProjects
        };
    } catch (error) {
        console.error('Error fetching GitHub projects:', error);
        
        document.getElementById('featured-project').innerHTML = '<p>Unable to load projects from GitHub. Please check your internet connection and try again later.</p>';
        document.getElementById('other-projects').innerHTML = '';
        
        return null;
    }
}

async function fetchReadmeOnDemand(repoName, branch = 'main') {
    try {
        console.log(`Fetching README for ${repoName}/${branch}`);
        clearBrowserCache();

        const cacheBuster = new Date().getTime() + Math.random().toString(36).substring(2, 15);
        const url = `https://raw.githubusercontent.com/TFelbor/${repoName}/${branch}/README.md?timestamp=${cacheBuster}`;

        const response = await fetch(url, {
            method: 'GET',
            mode: 'cors',
            cache: 'no-store',
            redirect: 'follow'
        });

        if (response.ok) {
            console.log(`Successfully fetched README for ${repoName}/${branch}`);
            return await response.text();
        } else {
            console.warn(`Failed to fetch README for ${repoName}/${branch}:`, response.status);
            
            if (branch !== 'master') {
                const masterUrl = `https://raw.githubusercontent.com/TFelbor/${repoName}/master/README.md?timestamp=${cacheBuster}`;
                const masterResponse = await fetch(masterUrl, {
                    method: 'GET',
                    mode: 'cors',
                    cache: 'no-store'
                });
                
                if (masterResponse.ok) {
                    return await masterResponse.text();
                }
            }
            
            return `# ${repoName.replace(/_/g, ' ')}\n\nNo README content available for this project.`;
        }
    } catch (error) {
        console.error(`Error fetching README for ${repoName}/${branch}:`, error);
        return `# ${repoName.replace(/_/g, ' ')}\n\nError loading README content.`;
    }
}
