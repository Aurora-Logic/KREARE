<?php

namespace App\Content;

/**
 * Every section of the home page: what the admin may change in it, how long
 * each piece may be, and the launch copy it starts with.
 *
 * This one list drives three things, so they cannot drift apart: the
 * validation of a save, the form the admin draws (it is sent as JSON), and
 * the fallback the page renders when a field has never been saved.
 *
 * Field types:
 *   text      one line             textarea  several lines (line breaks kept)
 *   image     a path from the media upload, or a bundled file under img/
 *   list      several short lines, e.g. rotating words
 *   items     repeated groups of fields, e.g. cards
 */
final class Sections
{
    /** @return array<string, array{label: string, description: string, anchor: ?string, numbers: int, hideable: bool, fields: list<array<string, mixed>>}> */
    public static function all(): array
    {
        return [
            'header' => [
                'label' => 'Header and loader',
                'description' => 'The menu, the clock and the lines shown while the page loads.',
                'anchor' => null,
                'numbers' => 0,
                'hideable' => false,
                'fields' => [
                    self::text('navStudio', 'Menu: Studio', 'Studio', 24),
                    self::text('navServices', 'Menu: Services', 'Services', 24),
                    self::text('navTalent', 'Menu: Talent', 'Talent', 24),
                    self::text('navClients', 'Menu: Clients', 'Clients', 24),
                    self::text('navFounder', 'Menu: Founder', 'Founder', 24),
                    self::text('navFaq', 'Menu: FAQ', 'FAQ', 24, help: 'In the footer only.'),
                    self::text('navContact', 'Menu: Contact', 'Contact', 24, help: 'In the phone menu.'),
                    self::text('navCareers', 'Menu: Careers', 'Careers', 24, help: 'In the top menu, the phone menu and the footer, while the careers page is shown.'),
                    self::text('navCta', 'Menu button', "Let's create", 30),
                    self::text('clockCity', 'Clock city', 'Mumbai', 30, help: 'The clock always shows India time.'),
                    self::list('loaderMessages', 'Loading lines', [
                        'sharpening pencils…', 'warming up the chai…', 'arguing about kerning…',
                        'hiding the stock photos…', 'one more idea…', 'okay. ready.',
                    ], 60, 10, help: 'Shown one after another while the page loads. The last one shows when it is ready.'),
                ],
            ],
            'hero' => [
                'label' => 'Hero',
                'description' => 'The first screen, over the fingerprint.',
                'anchor' => 'top',
                'numbers' => 0,
                'hideable' => false,
                'fields' => [
                    self::text('title', 'Headline', 'CREATED BY HUMANS.', 40, help: 'Each word rises in on its own.'),
                    self::text('tagline', 'Tagline', 'Content · Branding · Production', 80),
                    self::text('note', 'Handwritten note, bottom left', 'go on, touch it.', 60, required: false),
                    self::textarea('scrawl', 'Handwritten note, top right', "made by people,\nnot presets", 80, required: false),
                    self::text('stamp', 'Spinning stamp text', 'Content · Branding · Production ·', 44, help: 'Runs round the circle; about 34 characters fills it.'),
                ],
            ],
            'who' => [
                'label' => 'Who we are',
                'description' => 'The manifesto and the four numbers under it.',
                'anchor' => 'who',
                'numbers' => 1,
                'hideable' => true,
                'fields' => [
                    self::text('eyebrow', 'Label', 'Who we are', 40),
                    self::textarea('headline', 'Manifesto', 'KREARE brings brands, artists and creative possibilities together.', 200, help: 'Lights up word by word as it scrolls. The word KREARE is set in spaced capitals.'),
                    self::textarea('body', 'Paragraph', 'We operate across media, marketing, entertainment and experiences, creating integrated solutions that help our partners build presence, relevance and long-term value.', 400),
                    self::list('pair', 'Who we work with', ['Brands', 'Artists', 'Businesses'], 20, 4, help: 'Joined with ×.'),
                    self::text('stat1Value', 'First number', '360', 5, pattern: 'digits'),
                    self::text('stat1Suffix', 'After the first number', '°', 3, required: false),
                    self::text('stat1Label', 'First number’s label', 'Media & marketing', 30),
                    self::text('disciplinesLabel', 'Disciplines label', 'Disciplines', 30, help: 'The number counts the disciplines that are shown.'),
                    self::text('chaiLabel', 'Chai counter label', 'Cups of chai today', 30, help: 'The counter goes up through the working day.'),
                    self::text('teamValue', 'Team number', '1', 4, pattern: 'digits'),
                    self::text('teamLabel', 'Team label', 'Team', 30),
                    self::textarea('teamNote', 'Note beside the team number', "(just one.\nwe counted.)", 60, required: false),
                ],
            ],
            'positioning' => [
                'label' => 'Positioning',
                'description' => '“Not a conventional agency.” and its three points.',
                'anchor' => null,
                'numbers' => 1,
                'hideable' => true,
                'fields' => [
                    self::text('eyebrow', 'Label', 'Positioning', 40),
                    self::text('headline', 'Statement', 'Not a conventional agency.', 80, help: 'The first word gets the hand-drawn circle.'),
                    self::text('note', 'Handwritten note', 'not even a little bit.', 60, required: false),
                    self::items('pillars', 'Points', [
                        ['title' => 'What we are', 'body' => 'A premium 360° media and marketing agency for brands, artists and businesses.'],
                        ['title' => 'How we work', 'body' => 'As a creative and strategic partner, side by side, from idea to execution.'],
                        ['title' => 'What we make', 'body' => 'Strategy, storytelling and original content concepts, built by people for people.'],
                    ], [self::text('title', 'Title', '', 40), self::textarea('body', 'Text', '', 200)], 4, help: 'Numbered I, II, III in order.'),
                ],
            ],
            'principles' => [
                'label' => 'Principles',
                'description' => 'The red “Why KREARE” cards.',
                'anchor' => null,
                'numbers' => 1,
                'hideable' => true,
                'fields' => [
                    self::text('eyebrow', 'Label', 'Principles', 40),
                    self::text('title', 'Heading', 'Why KREARE', 40),
                    self::textarea('intro', 'Introduction', 'Four things we never trade away, on any brief.', 160),
                    self::text('note', 'Handwritten note', 'pick a favourite', 40, required: false),
                    self::items('cards', 'Cards', [
                        ['title' => 'Curiosity first', 'body' => 'We look at every launch the way no one has yet.', 'aside' => 'we will ask "why?" at least five times. sorry, not sorry.'],
                        ['title' => 'One team, start to finish', 'body' => 'Idea, shoot, edit and rollout, under one roof.', 'aside' => 'no "that\'s another department." there is no other department.'],
                        ['title' => 'An eye for now', 'body' => "Modern visuals made for how today's audience scrolls and stops.", 'aside' => "we've watched more reels than we'd like to admit. for research."],
                        ['title' => 'Built to scale', 'body' => "From a single launch to a brand's whole creative year.", 'aside' => 'one post or one whole year. same energy.'],
                    ], [
                        self::text('title', 'Title', '', 40),
                        self::textarea('body', 'Text', '', 160),
                        self::text('aside', 'Handwritten line', '', 100, required: false),
                    ], 6, help: 'Four fit one row on a desktop.'),
                ],
            ],
            'services' => [
                'label' => 'Services',
                'description' => 'The heading over the services list. The services themselves are under Services.',
                'anchor' => 'services',
                'numbers' => 1,
                'hideable' => true,
                'fields' => [
                    self::text('eyebrow', 'Label', 'Services', 40),
                    self::text('title', 'Heading', 'What we do', 40),
                    self::textarea('intro', 'Introduction', "Three kinds of partners. One goal: work people can't scroll past.", 160),
                    self::text('note', 'Handwritten note', "or all three, if you're greedy :)", 60, required: false),
                    self::text('rotatorPrefix', 'Line before the changing words', 'We make brands', 40),
                    self::list('rotatorWords', 'Changing words', [
                        'the main character.', 'un-skippable.', 'worth a screenshot.', 'the talk of the group chat.', "your competitor's headache.",
                    ], 40, 8),
                ],
            ],
            'disciplines' => [
                'label' => 'Disciplines',
                'description' => 'The heading over the disciplines. The disciplines themselves are under Disciplines.',
                'anchor' => null,
                'numbers' => 1,
                'hideable' => true,
                'fields' => [
                    self::text('eyebrow', 'Label', 'Disciplines', 40),
                    self::text('title', 'Heading', '{count} disciplines. One team.', 60, help: '{count} becomes the number of disciplines shown, in words.'),
                    self::textarea('note', 'Handwritten note', "all under one roof.\n(it's a big roof.)", 60, required: false),
                ],
            ],
            'talent' => [
                'label' => 'Talent',
                'description' => 'The red section with the drifting photos, and the ticker under it. The photos are under Talent photos.',
                'anchor' => 'talent',
                'numbers' => 1,
                'hideable' => true,
                'fields' => [
                    self::text('eyebrow', 'Label', 'Talent', 40),
                    self::text('titleLeft', 'Heading, first word', 'Brands', 20),
                    self::text('titleRight', 'Heading, second word', 'Talent', 20, help: 'Joined to the first with ×.'),
                    self::textarea('intro', 'Introduction', 'We bring brands and talent together to create what neither could create alone.', 200),
                    self::textarea('note', 'Handwritten note', "real faces. real stories.\nzero stock photos.", 80, required: false),
                    self::textarea('caption', 'Line under the photos', "Actors, creators, musicians and on-screen personalities we've cast, directed and produced with.", 200),
                    self::text('button', 'Button', 'Work with our talent →', 40),
                    self::list('tickerPhrases', 'Ticker under the section', [
                        'no jargon', 'no templates', 'no "let\'s circle back"', 'no stock photos', 'no boring', 'just ideas that make you go "wait, what?"',
                    ], 60, 10),
                ],
            ],
            'clients' => [
                'label' => 'Clients',
                'description' => 'The heading over the logo grid. The logos are under Clients.',
                'anchor' => 'clients',
                'numbers' => 1,
                'hideable' => true,
                'fields' => [
                    self::text('eyebrow', 'Label', 'Clients', 40),
                    self::text('title', 'Heading', "Brands we've worked with.", 60),
                    self::textarea('intro', 'Introduction', 'Beauty, eyewear, fine jewellery and lifestyle names that trust us with how they meet the world.', 200),
                    self::text('more', 'Link under the logos', 'your logo here next? →', 40, required: false),
                ],
            ],
            'vision' => [
                'label' => 'Vision and mission',
                'description' => 'Two statements side by side; each takes a number.',
                'anchor' => null,
                'numbers' => 2,
                'hideable' => true,
                'fields' => [
                    self::text('visionEyebrow', 'Vision label', 'Vision', 30),
                    self::text('visionTitle', 'Vision heading', 'A creative space.', 40),
                    self::textarea('visionBody', 'Vision', "To become India's most curious creative space. The first call for any product, brand or artist that wants to be seen differently.", 300),
                    self::text('missionEyebrow', 'Mission label', 'Mission', 30),
                    self::text('missionTitle', 'Mission heading', 'The whole journey.', 40),
                    self::textarea('missionBody', 'Mission', 'To own the whole creative journey, from pre-production to post, so every idea reaches the world exactly as it was imagined.', 300),
                ],
            ],
            'founder' => [
                'label' => 'Founder',
                'description' => 'Photo, story and signature.',
                'anchor' => 'founder',
                'numbers' => 1,
                'hideable' => true,
                'fields' => [
                    self::text('eyebrow', 'Label', 'Founder', 40),
                    self::text('name', 'Name', 'Suriya', 40, help: 'The heading, and the handwritten signature.'),
                    self::image('photo', 'Photo', 'img/founder.jpg', help: 'Portrait. It fills the left half on a desktop; the face should sit in the upper third.'),
                    self::text('photoAlt', 'Photo description', 'Suriya, founder of KREARE', 120, help: 'Read aloud by screen readers.'),
                    self::textarea('photoNote', 'Handwritten note on the photo', "the human\nbehind it all", 60, required: false),
                    self::textarea('bio', 'Story', 'Suriya is curious by instinct. Whenever a new product appears, she is already picturing how it should meet the world: the story, the look, the moment. KREARE is that instinct turned into a studio, with her eye on every stage from first idea to final cut.', 700),
                    self::textarea('quote', 'Quote', 'Every time something new comes out, I picture how it should meet the world.', 200, help: 'Without quotation marks; they are added.'),
                    self::text('cite', 'Under the quote', 'Founder, KREARE', 60),
                ],
            ],
            'voice' => [
                'label' => 'How we talk',
                'description' => 'The traits and the “we say / we don’t say” pairs.',
                'anchor' => null,
                'numbers' => 1,
                'hideable' => true,
                'fields' => [
                    self::text('eyebrow', 'Label', 'How we talk', 40),
                    self::list('traits', 'Traits', ['Human', 'Bold', 'Collaborative', 'Restless'], 20, 6, help: 'Joined with ×.'),
                    self::text('note', 'Handwritten note', "we'd rather be weird than boring.", 60, required: false),
                    self::text('sayLabel', 'Left column label', 'We say', 30),
                    self::text('notLabel', 'Right column label', "We don't say", 30),
                    self::items('pairs', 'Pairs', [
                        ['say' => "Let's make something nobody has seen yet.", 'not' => 'We leverage synergies to maximise engagement.'],
                        ['say' => "Here's the idea. Here's why it works.", 'not' => 'Our holistic 360° solutions deliver best-in-class results.'],
                        ['say' => "Let's build this together.", 'not' => 'Our team will execute your deliverables.'],
                    ], [self::text('say', 'We say', '', 120), self::text('not', 'We don’t say (struck through)', '', 120)], 6, help: 'Without quotation marks; they are added.'),
                ],
            ],
            'faq' => [
                'label' => 'FAQ',
                'description' => 'The heading over the questions. The questions themselves are under FAQ.',
                'anchor' => 'faq',
                'numbers' => 1,
                'hideable' => true,
                'fields' => [
                    self::text('eyebrow', 'Label', 'Honest answers', 40),
                    self::text('title', 'Heading', 'Questions people actually ask.', 60),
                    self::textarea('note', 'Handwritten note', "(and a few they're too\npolite to ask)", 60, required: false),
                ],
            ],
            'contact' => [
                'label' => 'Contact',
                'description' => 'The signature card and its words. Phone, email and address are in Settings.',
                'anchor' => 'contact',
                'numbers' => 1,
                'hideable' => false,
                'fields' => [
                    self::text('eyebrow', 'Label', 'Contact', 40),
                    self::text('titleLead', 'Heading, before ×', 'KREARE', 20),
                    self::list('rotatorWords', 'Changing words after ×', ['You', 'your brand', 'your next launch', 'your big idea', "your mum's bakery", 'You'], 30, 8),
                    self::text('subtitle', 'Sub-heading', 'Every great idea starts where two lines meet.', 80),
                    self::textarea('lead', 'Paragraph', "Ours starts with a signature. Leave yours, and we'll take it from there.", 200),
                    self::textarea('note', 'Handwritten note', "yes, with your finger.\nwe're old-school like that.", 80, required: false),
                    self::text('padHint', 'On the empty card', 'sign here', 20),
                    self::text('welcome', 'After signing: heading', 'Welcome, human.', 40),
                    self::textarea('welcomeSub', 'After signing: line above the form', "(robots can't sign like that. we checked.) now tell us what you're making:", 140),
                    self::text('thanksTitle', 'After sending: heading', 'Got it. Thank you.', 40),
                    self::textarea('thanksBody', 'After sending: line', "Project No. {project} is on our desk. We'll write back soon. Can't wait?", 160, help: '{project} becomes the enquiry’s number.'),
                ],
            ],
            'careers' => [
                'label' => 'Careers page',
                'description' => 'The page at /careers. The roles themselves are under Careers. Hiding this takes the whole page down.',
                'anchor' => null,
                'numbers' => 0,
                'hideable' => true,
                'page' => 'careers',
                'fields' => [
                    self::text('eyebrow', 'Label', 'Careers', 40),
                    self::text('title', 'Heading', 'Come make things with humans.', 60),
                    self::textarea('intro', 'Introduction', 'KREARE is a small team that does a lot: strategy, shoots, edits, talent and launches, under one roof. If you are curious by instinct and allergic to templates, read on.', 300),
                    self::text('note', 'Handwritten note', 'no ninjas. no rockstars. just people.', 60, required: false),
                    self::text('perksTitle', 'Reasons heading', 'Why work here', 40),
                    self::items('perks', 'Reasons', [
                        ['title' => 'Real work, early', 'body' => 'Your name on things that go live, not on decks nobody reads.', 'aside' => 'yes, from week one.'],
                        ['title' => 'One team', 'body' => 'Strategy, shoot, edit and launch sit at the same table. You see the whole journey.', 'aside' => 'there is no other department.'],
                        ['title' => 'Taste over tools', 'body' => 'Tools help. We hire for the eye, and give it room to grow.', 'aside' => 'and unlimited chai.'],
                    ], [
                        self::text('title', 'Title', '', 40),
                        self::textarea('body', 'Text', '', 160),
                        self::text('aside', 'Handwritten line', '', 80, required: false),
                    ], 6),
                    self::text('rolesTitle', 'Roles heading', 'Open roles', 40),
                    self::text('emptyTitle', 'When no role is open: heading', 'No open roles right now.', 60),
                    self::textarea('emptyBody', 'When no role is open: line', 'We still want to hear from curious people. Tell us what you make, and we will write when something fits.', 200),
                    self::text('formTitle', 'Form heading', 'Apply', 40),
                    self::textarea('formLead', 'Above the form', 'A few lines and a link to your work. No cover letters, no PDFs needed.', 200),
                    self::text('thanksTitle', 'After applying: heading', 'Got it. Thank you.', 40),
                    self::textarea('thanksBody', 'After applying: line', 'A human will read this. We reply to everyone, even when it is a no.', 200),
                    self::text('seoTitle', 'Browser tab and search title', 'Careers — KREARE', 70),
                    self::textarea('seoDescription', 'Search description', 'Join KREARE, a 360° creative studio in Mumbai: content, branding and production, made by people.', 200),
                ],
            ],
            'footer' => [
                'label' => 'Footer',
                'description' => 'The last screen.',
                'anchor' => null,
                'numbers' => 0,
                'hideable' => false,
                'fields' => [
                    self::textarea('note', 'Handwritten note', "you scrolled all the way down. that's commitment.\nwe like that in a partner.", 140, required: false),
                    self::text('statement', 'Statement', 'Now, go create', 40, help: 'A red full stop is added.'),
                    self::text('signature', 'Signature', '— the humans at KREARE', 60),
                    self::text('tagline', 'Footer line', 'CREATED BY HUMANS.', 40),
                    self::text('copyright', 'After the year', 'KREARE · Mumbai', 40, help: '“© 2026” is added before it.'),
                ],
            ],
        ];
    }

    /**
     * The first number each shown section takes. Hidden sections take none,
     * so the page never skips from 03 to 05.
     *
     * @param  array<string, bool>  $visible
     * @return array<string, int>
     */
    public static function numbers(array $visible): array
    {
        $out = [];
        $next = 1;
        foreach (self::all() as $key => $section) {
            if ($section['numbers'] > 0 && ($visible[$key] ?? true)) {
                $out[$key] = $next;
                $next += $section['numbers'];
            }
        }

        return $out;
    }

    /** @return array<string, mixed>|null */
    public static function get(string $key): ?array
    {
        return self::all()[$key] ?? null;
    }

    /** @return array<string, mixed> The launch copy for one section. */
    public static function defaults(string $key): array
    {
        $out = [];
        foreach (self::get($key)['fields'] ?? [] as $field) {
            $out[$field['name']] = $field['default'];
        }

        return $out;
    }

    /**
     * Saved content over the defaults, keeping only fields the schema knows.
     * A field added to the schema later renders its default until edited;
     * one removed later is simply ignored.
     *
     * @param  array<string, mixed>|null  $stored
     * @return array<string, mixed>
     */
    public static function merge(string $key, ?array $stored): array
    {
        $out = self::defaults($key);
        foreach (self::get($key)['fields'] ?? [] as $field) {
            $name = $field['name'];
            if (! is_array($stored) || ! array_key_exists($name, $stored)) {
                continue;
            }
            $value = $stored[$name];
            // A required field saved empty would leave a hole in the design.
            if ($field['required'] && ($value === null || $value === '' || $value === [])) {
                continue;
            }
            $out[$name] = $value;
        }

        return $out;
    }

    /**
     * Validation rules for a save of one section. Keys are the field paths
     * the admin uses, so a refusal lands under the right input.
     *
     * @return array<string, list<mixed>>
     */
    public static function rules(string $key): array
    {
        $rules = [];
        foreach (self::get($key)['fields'] as $field) {
            $rules += self::fieldRules($field['name'], $field);
        }

        return $rules;
    }

    /** @return array<string, list<mixed>> */
    private static function fieldRules(string $path, array $f): array
    {
        $presence = $f['required'] ? 'required' : 'nullable';

        return match ($f['type']) {
            'text', 'textarea' => [$path => array_values(array_filter([
                $presence, 'string', 'max:'.$f['max'],
                ($f['pattern'] ?? null) === 'digits' ? 'regex:/^\d+$/' : null,
            ]))],
            'image' => [$path => [$presence, 'string', 'max:255', new MediaPath]],
            'list' => [
                $path => [$presence, 'array', 'max:'.$f['maxItems']],
                "$path.*" => ['required', 'string', 'max:'.$f['max']],
            ],
            'items' => array_merge(
                [$path => [$presence, 'array', 'max:'.$f['maxItems']]],
                ...array_map(fn ($sub) => self::fieldRules("$path.*.{$sub['name']}", $sub), $f['fields']),
            ),
        };
    }

    // ---- field builders -------------------------------------------------

    private static function text(string $name, string $label, string $default, int $max, ?string $help = null, bool $required = true, ?string $pattern = null): array
    {
        return compact('name', 'label', 'default', 'max', 'help', 'required', 'pattern') + ['type' => 'text'];
    }

    private static function textarea(string $name, string $label, string $default, int $max, ?string $help = null, bool $required = true): array
    {
        return compact('name', 'label', 'default', 'max', 'help', 'required') + ['type' => 'textarea'];
    }

    private static function image(string $name, string $label, string $default, ?string $help = null): array
    {
        return compact('name', 'label', 'default', 'help') + ['type' => 'image', 'required' => true];
    }

    private static function list(string $name, string $label, array $default, int $max, int $maxItems, ?string $help = null): array
    {
        return compact('name', 'label', 'default', 'max', 'maxItems', 'help') + ['type' => 'list', 'required' => true];
    }

    private static function items(string $name, string $label, array $default, array $fields, int $maxItems, ?string $help = null): array
    {
        return compact('name', 'label', 'default', 'fields', 'maxItems', 'help') + ['type' => 'items', 'required' => true];
    }
}
